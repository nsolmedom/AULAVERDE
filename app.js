// ============================================
// AulaVerde - Agronomy Learning App
// Main Application Logic
// ============================================

// ============================================
// State Management
// ============================================

let appState = {
  currentScreen: 'learning-path',
  currentLesson: null,
  currentQuestionIndex: 0,
  lessonAnswers: [],
  currentUser: null,
  user: {
    xp: 0,
    level: 1,
    streak: 0,
    hearts: 5,
    completedLessons: [],
    lastVisit: null,
    totalCorrect: 0,
    totalAnswered: 0,
    bestStreak: 0,
    studyTime: 0,
    daysActive: 0,
    dailyGoal: 100,
    soundEffects: true,
    notifications: true,
    challengesCompleted: [],
    currentChallenge: null
  },
  aiCourse: {
    topic: '',
    moduleCount: 0,
    inProgress: false,
    modules: [] // Almacena info de módulos generados para contexto
  }
};

// ============================================
// Authentication System
// ============================================

function initAuth() {
  const currentUser = localStorage.getItem('aulaVerde_currentUser');

  if (currentUser) {
    appState.currentUser = currentUser;
    loadUserData(currentUser);
    showMainApp();
    init(); // Initialize and render content
  } else {
    showAuthScreen();
  }
}

function showAuthScreen() {
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('main-app').style.display = 'none';
}

function showMainApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
}

function register() {
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const avatar = document.querySelector('#avatar-selector .avatar-option.selected').dataset.avatar;
  const errorDiv = document.getElementById('register-error');

  // Validation
  if (!name || !email || !password) {
    errorDiv.textContent = 'Por favor completa todos los campos';
    return;
  }

  if (password.length < 6) {
    errorDiv.textContent = 'La contraseña debe tener al menos 6 caracteres';
    return;
  }

  if (!isValidEmail(email)) {
    errorDiv.textContent = 'Por favor ingresa un email válido';
    return;
  }

  // Check if user already exists
  const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
  if (users[email]) {
    errorDiv.textContent = 'Este email ya está registrado';
    return;
  }

  // Create new user
  users[email] = {
    name,
    email,
    password: btoa(password), // Simple encoding (not secure for production)
    avatar,
    createdAt: new Date().toISOString()
  };

  localStorage.setItem('aulaVerde_users', JSON.stringify(users));

  // Auto login
  loginUser(email);
}

function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('login-error');

  if (!email || !password) {
    errorDiv.textContent = 'Por favor completa todos los campos';
    return;
  }

  const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
  const user = users[email];

  if (!user) {
    errorDiv.textContent = 'Usuario no encontrado';
    return;
  }

  if (atob(user.password) !== password) {
    errorDiv.textContent = 'Contraseña incorrecta';
    return;
  }

  loginUser(email);
}

function loginUser(email) {
  localStorage.setItem('aulaVerde_currentUser', email);
  appState.currentUser = email;
  loadUserData(email);
  showMainApp();
  init();
}

function logout() {
  if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
    localStorage.removeItem('aulaVerde_currentUser');
    appState.currentUser = null;
    showAuthScreen();
  }
}

function loadUserData(email) {
  const userDataKey = `aulaVerde_userData_${email}`;
  const saved = localStorage.getItem(userDataKey);

  if (saved) {
    const loaded = JSON.parse(saved);
    appState.user = { ...appState.user, ...loaded };
  }

  // Load AI Course State
  const aiCourseKey = `aulaVerde_aiCourse_${email}`;
  const savedAI = localStorage.getItem(aiCourseKey);
  if (savedAI) {
    appState.aiCourse = JSON.parse(savedAI);
  }

  // Load Custom Lessons
  loadCustomLessons(email);

  // Load user profile
  const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
  const userProfile = users[email];

  if (userProfile) {
    // Safely update DOM elements if they exist
    const profileName = document.getElementById('profile-name');
    if (profileName) profileName.textContent = userProfile.name;

    const profileAvatar = document.getElementById('profile-avatar');
    if (profileAvatar) profileAvatar.textContent = userProfile.avatar;

    const settingsName = document.getElementById('settings-name');
    if (settingsName) settingsName.value = userProfile.name;

    // Set avatar in settings
    const settingsAvatarSelector = document.getElementById('settings-avatar-selector');
    if (settingsAvatarSelector) {
      settingsAvatarSelector.querySelectorAll('.avatar-option').forEach(opt => {
        opt.classList.remove('selected');
        if (opt.dataset.avatar === userProfile.avatar) {
          opt.classList.add('selected');
        }
      });
    }
  }
}

function saveUserData() {
  if (!appState.currentUser) return;

  const userDataKey = `aulaVerde_userData_${appState.currentUser}`;
  localStorage.setItem(userDataKey, JSON.stringify(appState.user));

  // Save AI Course State
  const aiCourseKey = `aulaVerde_aiCourse_${appState.currentUser}`;
  localStorage.setItem(aiCourseKey, JSON.stringify(appState.aiCourse));

  // Save Custom Lessons
  saveCustomLessons();
}

function saveCustomLessons() {
  if (!appState.currentUser) return;
  const customUnitsKey = `aulaVerde_customUnits_${appState.currentUser}`;
  const customUnits = lessonsData.units.filter(unit => unit.isAIGenerated);
  localStorage.setItem(customUnitsKey, JSON.stringify(customUnits));
}

function loadCustomLessons(email) {
  const customUnitsKey = `aulaVerde_customUnits_${email}`;
  const savedUnits = localStorage.getItem(customUnitsKey);

  if (savedUnits) {
    const customUnits = JSON.parse(savedUnits);

    // Remove existing AI units to avoid duplicates if reloading
    lessonsData.units = lessonsData.units.filter(unit => !unit.isAIGenerated);

    // Append saved units
    lessonsData.units.push(...customUnits);
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============================================
// Daily Challenge System
// ============================================

const challengeTypes = [
  {
    id: 'complete-3-lessons',
    title: 'Maestro del Día',
    description: 'Completa 3 lecciones hoy',
    icon: 'book',
    reward: 100,
    check: (state) => {
      const today = new Date().toDateString();
      const todayLessons = state.user.completedLessons.filter(l => {
        // This is simplified - in production you'd track completion dates
        return true;
      });
      return todayLessons.length >= 3;
    }
  },
  {
    id: 'earn-200-xp',
    title: 'Cazador de XP',
    description: 'Gana 200 XP en un solo día',
    icon: 'star',
    reward: 150,
    check: (state) => state.user.xp >= 200
  },
  {
    id: 'perfect-accuracy',
    title: 'Perfeccionista',
    description: 'Completa una lección con 100% de precisión',
    icon: 'check',
    reward: 120,
    check: (state) => {
      // Check if last lesson was perfect
      return state.lessonAnswers.length > 0 &&
        state.lessonAnswers.every(a => a.correct);
    }
  },
  {
    id: 'answer-20-correct',
    title: 'Experto Respondedor',
    description: 'Responde 20 preguntas correctamente',
    icon: 'trophy',
    reward: 80,
    check: (state) => state.user.totalCorrect >= 20
  }
];

function generateDailyChallenge() {
  const today = new Date().toDateString();
  const lastChallengeDate = localStorage.getItem('aulaVerde_lastChallengeDate');

  if (lastChallengeDate === today && appState.user.currentChallenge) {
    return appState.user.currentChallenge;
  }

  // Generate new challenge
  const randomChallenge = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
  appState.user.currentChallenge = {
    ...randomChallenge,
    date: today,
    progress: 0,
    completed: false
  };

  localStorage.setItem('aulaVerde_lastChallengeDate', today);
  saveUserData();

  return appState.user.currentChallenge;
}

function checkDailyChallenge() {
  if (!appState.user.currentChallenge) return;

  const challenge = challengeTypes.find(c => c.id === appState.user.currentChallenge.id);
  if (challenge && challenge.check(appState) && !appState.user.currentChallenge.completed) {
    appState.user.currentChallenge.completed = true;
    appState.user.xp += appState.user.currentChallenge.reward;
    appState.user.challengesCompleted.push({
      id: appState.user.currentChallenge.id,
      date: new Date().toISOString(),
      reward: appState.user.currentChallenge.reward
    });
    saveUserData();
    renderDailyChallenge();
    updateUI();
  }
}

function renderDailyChallenge() {
  const challenge = generateDailyChallenge();
  const container = document.getElementById('daily-challenge-card');

  const timeUntilMidnight = getTimeUntilMidnight();

  container.innerHTML = `
    <div class="challenge-icon">${getIcon(challenge.icon, { class: 'icon-' + challenge.icon }) || challenge.icon}</div>
    <h3 class="challenge-title">${challenge.title}</h3>
    <p class="challenge-description">${challenge.description}</p>
    <div class="challenge-reward">🎁 Recompensa: +${challenge.reward} XP</div>
    ${challenge.completed ?
      '<div class="challenge-status" style="color: var(--success); font-size: 1.5rem; font-weight: 800;">' + getIcon('check') + ' ¡Completado!</div>' :
      '<div class="challenge-status" style="color: var(--secondary-blue); font-size: 1.25rem; font-weight: 700;">En Progreso...</div>'
    }
    <div class="challenge-timer">⏰ Nuevo desafío en: ${timeUntilMidnight}</div>
  `;

  // Render challenge history
  renderChallengeHistory();
}

function renderChallengeHistory() {
  const container = document.getElementById('challenge-history-list');
  const history = appState.user.challengesCompleted.slice(-10).reverse();

  if (history.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-700);">Aún no has completado ningún desafío</p>';
    return;
  }

  container.innerHTML = history.map(ch => {
    const challenge = challengeTypes.find(c => c.id === ch.id);
    const date = new Date(ch.date).toLocaleDateString();
    return `
      <div class="challenge-history-item">
        <div>
          <div style="font-weight: 700;">${challenge ? challenge.title : 'Desafío'}</div>
          <div class="challenge-history-date">${date}</div>
        </div>
        <div class="challenge-history-status completed">+${ch.reward} XP</div>
      </div>
    `;
  }).join('');
}

function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const diff = midnight - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
}

// ============================================
// Leaderboard System
// ============================================

function renderLeaderboard() {
  const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
  const leaderboardData = [];

  // Collect all users' data
  Object.keys(users).forEach(email => {
    const userDataKey = `aulaVerde_userData_${email}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');

    leaderboardData.push({
      email,
      name: users[email].name,
      avatar: users[email].avatar,
      xp: userData.xp || 0,
      level: userData.level || 1,
      completedLessons: (userData.completedLessons || []).length
    });
  });

  // Sort by XP
  leaderboardData.sort((a, b) => b.xp - a.xp);

  const container = document.getElementById('leaderboard-list');

  if (leaderboardData.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-700); padding: 2rem;">Sé el primero en la clasificación</p>';
    return;
  }

  container.innerHTML = leaderboardData.map((user, index) => {
    const rank = index + 1;
    const isCurrentUser = user.email === appState.currentUser;
    const rankClass = rank === 1 ? 'top-1' : rank === 2 ? 'top-2' : rank === 3 ? 'top-3' : '';

    return `
      <div class="leaderboard-entry ${isCurrentUser ? 'current-user' : ''}">
        <div class="leaderboard-rank ${rankClass}">${rank}</div>
        <div class="leaderboard-avatar">${user.avatar}</div>
        <div class="leaderboard-info">
          <div class="leaderboard-name">${user.name} ${isCurrentUser ? '(Tú)' : ''}</div>
          <div class="leaderboard-stats">Nivel ${user.level} • ${user.completedLessons} lecciones</div>
        </div>
        <div class="leaderboard-xp">${user.xp} XP</div>
      </div>
    `;
  }).join('');
}

// ============================================
// Statistics System
// ============================================

function renderStatistics() {
  // Update overview stats
  document.getElementById('total-study-time').textContent = `${appState.user.studyTime || 0} min`;
  document.getElementById('days-active').textContent = appState.user.daysActive || 0;
  document.getElementById('best-streak').textContent = appState.user.bestStreak || appState.user.streak;

  // Render progress by unit
  renderUnitProgress();
}

function renderUnitProgress() {
  const container = document.getElementById('unit-progress-container');

  container.innerHTML = lessonsData.units.map(unit => {
    const totalLessons = unit.lessons.length;
    const completedLessons = unit.lessons.filter(lesson =>
      appState.user.completedLessons.includes(lesson.id)
    ).length;
    const percentage = Math.round((completedLessons / totalLessons) * 100);

    return `
      <div class="unit-progress-item">
        <div class="unit-progress-header">
          <div class="unit-progress-title">${unit.title}</div>
          <div class="unit-progress-percentage">${percentage}%</div>
        </div>
        <div class="unit-progress-bar">
          <div class="unit-progress-fill" style="width: ${percentage}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

// ============================================
// Settings System
// ============================================

function saveProfileSettings() {
  const name = document.getElementById('settings-name').value.trim();
  const avatar = document.querySelector('#settings-avatar-selector .avatar-option.selected').dataset.avatar;

  if (!name) {
    alert('Por favor ingresa un nombre');
    return;
  }

  // Update user profile
  const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
  if (users[appState.currentUser]) {
    users[appState.currentUser].name = name;
    users[appState.currentUser].avatar = avatar;
    localStorage.setItem('aulaVerde_users', JSON.stringify(users));

    // Update UI
    document.getElementById('profile-name').textContent = name;
    document.getElementById('profile-avatar').textContent = avatar;

    alert('✅ Perfil actualizado correctamente');
  }
}

function savePreferences() {
  appState.user.dailyGoal = parseInt(document.getElementById('daily-goal').value) || 100;
  appState.user.soundEffects = document.getElementById('sound-effects').checked;
  appState.user.notifications = document.getElementById('notifications').checked;

  saveUserData();
}

function deleteAccount() {
  if (confirm('⚠️ ¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
    if (confirm('Esta es tu última oportunidad. ¿Realmente quieres eliminar tu cuenta?')) {
      // Remove user data
      const userDataKey = `aulaVerde_userData_${appState.currentUser}`;
      localStorage.removeItem(userDataKey);

      // Remove user from users list
      const users = JSON.parse(localStorage.getItem('aulaVerde_users') || '{}');
      delete users[appState.currentUser];
      localStorage.setItem('aulaVerde_users', JSON.stringify(users));

      // Logout
      localStorage.removeItem('aulaVerde_currentUser');
      appState.currentUser = null;
      showAuthScreen();

      alert('Tu cuenta ha sido eliminada');
    }
  }
}



// ============================================
// Lesson Data - Agronomy Content
// ============================================

const lessonsData = {
  units: [
    {
      id: 'soil-science',
      title: '🌍 Ciencia del Suelo',
      description: 'Aprende sobre tipos de suelo, composición y propiedades',
      lessons: [
        {
          id: 'soil-types',
          title: 'Tipos de Suelo',
          icon: 'soil',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuál es el mejor tipo de suelo para la mayoría de cultivos?',
              options: ['Arcilloso', 'Arenoso', 'Franco', 'Limoso'],
              correct: 2,
              explanation: 'El suelo franco tiene un equilibrio perfecto entre arena, limo y arcilla, proporcionando buena retención de agua y drenaje.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué característica tiene el suelo arenoso?',
              options: ['Alta retención de agua', 'Buen drenaje', 'Alta fertilidad', 'Difícil de trabajar'],
              correct: 1,
              explanation: 'El suelo arenoso tiene partículas grandes que permiten que el agua drene rápidamente.'
            },
            {
              type: 'fill-blank',
              question: 'El suelo _____ retiene mucha agua pero puede tener problemas de drenaje.',
              answer: 'arcilloso',
              alternatives: ['arcilla'],
              explanation: 'El suelo arcilloso tiene partículas muy finas que retienen agua pero pueden compactarse.'
            },
            {
              type: 'true-false',
              question: 'El pH del suelo afecta la disponibilidad de nutrientes para las plantas.',
              correct: true,
              explanation: 'El pH del suelo es crucial porque afecta la solubilidad y disponibilidad de nutrientes esenciales.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué componente NO es parte de la textura del suelo?',
              options: ['Arena', 'Limo', 'Arcilla', 'Humus'],
              correct: 3,
              explanation: 'El humus es materia orgánica descompuesta, no es parte de la textura mineral del suelo.'
            }
          ]
        },
        {
          id: 'soil-nutrients',
          title: 'Nutrientes del Suelo',
          icon: 'flask',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuáles son los macronutrientes primarios (NPK)?',
              options: ['Nitrógeno, Potasio, Calcio', 'Nitrógeno, Fósforo, Potasio', 'Nitrógeno, Fósforo, Calcio', 'Hierro, Zinc, Manganeso'],
              correct: 1,
              explanation: 'NPK representa Nitrógeno (N), Fósforo (P) y Potasio (K), los tres nutrientes más importantes.'
            },
            {
              type: 'fill-blank',
              question: 'El _____ es esencial para el crecimiento vegetativo y el color verde de las hojas.',
              answer: 'nitrógeno',
              alternatives: ['nitrogeno', 'n'],
              explanation: 'El nitrógeno es fundamental para la producción de clorofila y el crecimiento de hojas y tallos.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué nutriente promueve el desarrollo de raíces y flores?',
              options: ['Nitrógeno', 'Fósforo', 'Potasio', 'Calcio'],
              correct: 1,
              explanation: 'El fósforo es crucial para el desarrollo de raíces, flores y frutos.'
            },
            {
              type: 'true-false',
              question: 'Los micronutrientes se necesitan en grandes cantidades.',
              correct: false,
              explanation: 'Los micronutrientes se necesitan en pequeñas cantidades, pero son igualmente esenciales.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué indica un color amarillo en las hojas (clorosis)?',
              options: ['Exceso de agua', 'Deficiencia de nitrógeno', 'Exceso de luz', 'Buen estado de salud'],
              correct: 1,
              explanation: 'La clorosis (amarillamiento) generalmente indica deficiencia de nitrógeno u otros nutrientes.'
            }
          ]
        },
        {
          id: 'soil-ph',
          title: 'pH del Suelo',
          icon: 'chart',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué rango de pH se considera neutro?',
              options: ['5.5-6.5', '6.5-7.5', '7.5-8.5', '8.5-9.5'],
              correct: 1,
              explanation: 'Un pH entre 6.5 y 7.5 se considera neutro y es ideal para la mayoría de cultivos.'
            },
            {
              type: 'true-false',
              question: 'Un pH bajo indica suelo ácido.',
              correct: true,
              explanation: 'Un pH menor a 7 indica acidez, mientras que mayor a 7 indica alcalinidad.'
            },
            {
              type: 'fill-blank',
              question: 'Para aumentar el pH de un suelo ácido se puede agregar _____.',
              answer: 'cal',
              alternatives: ['caliza', 'carbonato de calcio'],
              explanation: 'La cal (carbonato de calcio) neutraliza la acidez del suelo.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué cultivo prefiere suelos ácidos?',
              options: ['Maíz', 'Arándanos', 'Trigo', 'Lechuga'],
              correct: 1,
              explanation: 'Los arándanos prosperan en suelos ácidos con pH entre 4.5 y 5.5.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué problema puede causar un pH muy alto?',
              options: ['Exceso de nitrógeno', 'Deficiencia de hierro', 'Exceso de agua', 'Mejor crecimiento'],
              correct: 1,
              explanation: 'En suelos alcalinos (pH alto), el hierro se vuelve menos disponible, causando clorosis.'
            }
          ]
        }
      ]
    },
    {
      id: 'crop-management',
      title: '🌾 Manejo de Cultivos',
      description: 'Técnicas de siembra, crecimiento y cosecha',
      lessons: [
        {
          id: 'planting-basics',
          title: 'Fundamentos de Siembra',
          icon: 'seed',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué es la densidad de siembra?',
              options: ['Profundidad de plantación', 'Número de plantas por área', 'Tipo de semilla', 'Época de siembra'],
              correct: 1,
              explanation: 'La densidad de siembra se refiere al número de plantas por unidad de área (hectárea, metro cuadrado, etc.).'
            },
            {
              type: 'fill-blank',
              question: 'La _____ es la capacidad de una semilla para germinar y producir una plántula normal.',
              answer: 'viabilidad',
              alternatives: ['germinación', 'poder germinativo'],
              explanation: 'La viabilidad o poder germinativo indica el porcentaje de semillas que pueden germinar.'
            },
            {
              type: 'true-false',
              question: 'Todas las semillas deben plantarse a la misma profundidad.',
              correct: false,
              explanation: 'La profundidad de siembra varía según el tamaño de la semilla; generalmente 2-3 veces su diámetro.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué es la estratificación de semillas?',
              options: ['Clasificar por tamaño', 'Tratamiento con frío', 'Remojar en agua', 'Secar al sol'],
              correct: 1,
              explanation: 'La estratificación es un tratamiento con frío para romper la latencia de algunas semillas.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál es la ventaja del trasplante vs siembra directa?',
              options: ['Más económico', 'Más rápido', 'Mejor control inicial', 'Menos trabajo'],
              correct: 2,
              explanation: 'El trasplante permite mejor control de condiciones iniciales y aprovechamiento del espacio.'
            }
          ]
        },
        {
          id: 'growth-stages',
          title: 'Etapas de Crecimiento',
          icon: 'plant',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuál es la primera etapa después de la germinación?',
              options: ['Floración', 'Plántula', 'Fructificación', 'Madurez'],
              correct: 1,
              explanation: 'Después de la germinación viene la etapa de plántula, donde se desarrollan las primeras hojas verdaderas.'
            },
            {
              type: 'fill-blank',
              question: 'La etapa _____ es cuando la planta desarrolla flores.',
              answer: 'floración',
              alternatives: ['floracion', 'reproductiva'],
              explanation: 'La floración es la etapa reproductiva donde se forman las flores.'
            },
            {
              type: 'true-false',
              question: 'La etapa vegetativa se enfoca en el crecimiento de hojas y tallos.',
              correct: true,
              explanation: 'Durante la etapa vegetativa, la planta se enfoca en crecimiento de biomasa (hojas, tallos, raíces).'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué factor NO afecta el tiempo de floración?',
              options: ['Fotoperíodo', 'Temperatura', 'Color del suelo', 'Edad de la planta'],
              correct: 2,
              explanation: 'El fotoperíodo, temperatura y edad afectan la floración; el color del suelo no es un factor directo.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuándo se debe cosechar la mayoría de frutas?',
              options: ['En floración', 'En madurez fisiológica', 'En germinación', 'En etapa vegetativa'],
              correct: 1,
              explanation: 'La cosecha se realiza en madurez fisiológica, cuando el fruto ha alcanzado su desarrollo completo.'
            }
          ]
        }
      ]
    },
    {
      id: 'pest-control',
      title: '🐛 Control de Plagas',
      description: 'Identificación y manejo de plagas y enfermedades',
      lessons: [
        {
          id: 'pest-identification',
          title: 'Identificación de Plagas',
          icon: 'bug',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué es una plaga?',
              options: ['Cualquier insecto', 'Organismo que causa daño económico', 'Solo insectos dañinos', 'Enfermedades de plantas'],
              correct: 1,
              explanation: 'Una plaga es cualquier organismo que causa daño económico significativo a los cultivos.'
            },
            {
              type: 'fill-blank',
              question: 'Los _____ son insectos que se alimentan de la savia de las plantas.',
              answer: 'áfidos',
              alternatives: ['afidos', 'pulgones'],
              explanation: 'Los áfidos o pulgones son plagas comunes que succionan la savia de las plantas.'
            },
            {
              type: 'true-false',
              question: 'Todos los insectos en un cultivo son plagas.',
              correct: false,
              explanation: 'Muchos insectos son benéficos (polinizadores, depredadores de plagas, etc.).'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué tipo de daño causan las larvas minadoras?',
              options: ['Comen raíces', 'Túneles en hojas', 'Perforan frutos', 'Cortan tallos'],
              correct: 1,
              explanation: 'Las larvas minadoras crean túneles característicos entre las capas de las hojas.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál es un signo de enfermedad fúngica?',
              options: ['Hojas mordidas', 'Manchas con halos', 'Insectos visibles', 'Crecimiento rápido'],
              correct: 1,
              explanation: 'Las enfermedades fúngicas a menudo causan manchas con halos amarillos o necróticos.'
            }
          ]
        },
        {
          id: 'ipm',
          title: 'Manejo Integrado de Plagas',
          icon: 'shield',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué significa MIP?',
              options: ['Manejo Intensivo de Plagas', 'Manejo Integrado de Plagas', 'Manejo Inmediato de Plagas', 'Manejo Industrial de Plagas'],
              correct: 1,
              explanation: 'MIP es Manejo Integrado de Plagas, un enfoque que combina múltiples estrategias de control.'
            },
            {
              type: 'fill-blank',
              question: 'El control _____ utiliza enemigos naturales de las plagas.',
              answer: 'biológico',
              alternatives: ['biologico', 'natural'],
              explanation: 'El control biológico usa depredadores, parasitoides y patógenos naturales de las plagas.'
            },
            {
              type: 'true-false',
              question: 'El MIP prioriza el uso de pesticidas químicos.',
              correct: false,
              explanation: 'El MIP prioriza métodos preventivos y biológicos, usando químicos solo cuando es necesario.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué es un umbral económico?',
              options: ['Precio del cultivo', 'Nivel de plaga que justifica control', 'Costo de pesticidas', 'Ganancia esperada'],
              correct: 1,
              explanation: 'El umbral económico es el nivel de plaga donde el costo del daño supera el costo del control.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál es una práctica cultural de control?',
              options: ['Aplicar insecticida', 'Rotación de cultivos', 'Liberar depredadores', 'Usar trampas'],
              correct: 1,
              explanation: 'La rotación de cultivos es una práctica cultural que interrumpe el ciclo de plagas.'
            }
          ]
        }
      ]
    },
    {
      id: 'irrigation',
      title: '💧 Riego y Agua',
      description: 'Sistemas de riego y manejo eficiente del agua',
      lessons: [
        {
          id: 'irrigation-methods',
          title: 'Métodos de Riego',
          icon: 'water',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuál es el método de riego más eficiente?',
              options: ['Inundación', 'Aspersión', 'Goteo', 'Surcos'],
              correct: 2,
              explanation: 'El riego por goteo es el más eficiente, con hasta 95% de eficiencia de uso del agua.'
            },
            {
              type: 'fill-blank',
              question: 'El riego por _____ simula la lluvia natural.',
              answer: 'aspersión',
              alternatives: ['aspersion'],
              explanation: 'El riego por aspersión distribuye el agua en forma de lluvia artificial.'
            },
            {
              type: 'true-false',
              question: 'El riego por inundación es muy eficiente en el uso del agua.',
              correct: false,
              explanation: 'El riego por inundación tiene baja eficiencia (50-60%) debido a evaporación y percolación.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué ventaja tiene el riego por goteo?',
              options: ['Bajo costo inicial', 'Reduce enfermedades foliares', 'Fácil instalación', 'No requiere mantenimiento'],
              correct: 1,
              explanation: 'El goteo mantiene el follaje seco, reduciendo enfermedades fúngicas y bacterianas.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuándo es mejor regar?',
              options: ['Mediodía', 'Tarde calurosa', 'Temprano en la mañana', 'No importa'],
              correct: 2,
              explanation: 'Regar temprano en la mañana minimiza la evaporación y permite que las hojas se sequen durante el día.'
            }
          ]
        },
        {
          id: 'water-management',
          title: 'Manejo del Agua',
          icon: 'drop',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué es la evapotranspiración?',
              options: ['Solo evaporación', 'Solo transpiración', 'Evaporación + transpiración', 'Precipitación'],
              correct: 2,
              explanation: 'La evapotranspiración es la suma de la evaporación del suelo y la transpiración de las plantas.'
            },
            {
              type: 'fill-blank',
              question: 'La _____ es la capacidad del suelo para retener agua disponible para las plantas.',
              answer: 'capacidad de campo',
              alternatives: ['capacidad campo'],
              explanation: 'La capacidad de campo es el agua que el suelo retiene después del drenaje por gravedad.'
            },
            {
              type: 'true-false',
              question: 'Más agua siempre es mejor para las plantas.',
              correct: false,
              explanation: 'El exceso de agua puede causar asfixia radicular y enfermedades. El balance es clave.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué indica el marchitamiento de las plantas?',
              options: ['Exceso de agua', 'Estrés hídrico', 'Exceso de nutrientes', 'Buena salud'],
              correct: 1,
              explanation: 'El marchitamiento generalmente indica que la planta no tiene suficiente agua disponible.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué es el punto de marchitez permanente?',
              options: ['Cuando el suelo está saturado', 'Cuando las plantas no pueden extraer más agua', 'Cuando llueve mucho', 'Cuando hace calor'],
              correct: 1,
              explanation: 'Es el contenido de humedad del suelo donde las plantas ya no pueden extraer agua y mueren.'
            }
          ]
        }
      ]
    },
    {
      id: 'fertilization',
      title: '🌿 Fertilización',
      description: 'Nutrición vegetal y aplicación de fertilizantes',
      lessons: [
        {
          id: 'fertilizer-types',
          title: 'Tipos de Fertilizantes',
          icon: 'lightning',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuál es la diferencia entre fertilizantes orgánicos e inorgánicos?',
              options: ['El color', 'El origen (natural vs sintético)', 'El precio', 'La efectividad'],
              correct: 1,
              explanation: 'Los orgánicos provienen de fuentes naturales (compost, estiércol), los inorgánicos son sintéticos.'
            },
            {
              type: 'fill-blank',
              question: 'Un fertilizante 10-20-10 contiene 10% de nitrógeno, 20% de _____ y 10% de potasio.',
              answer: 'fósforo',
              alternatives: ['fosforo', 'p'],
              explanation: 'Los números NPK indican el porcentaje de Nitrógeno, Fósforo y Potasio respectivamente.'
            },
            {
              type: 'true-false',
              question: 'Los fertilizantes orgánicos liberan nutrientes más lentamente que los inorgánicos.',
              correct: true,
              explanation: 'Los fertilizantes orgánicos se descomponen gradualmente, liberando nutrientes lentamente.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué es la fertirrigación?',
              options: ['Fertilizar antes de regar', 'Aplicar fertilizante con el agua de riego', 'Fertilizar después de regar', 'Regar sin fertilizar'],
              correct: 1,
              explanation: 'La fertirrigación es la aplicación de fertilizantes disueltos en el agua de riego.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál es una ventaja de los fertilizantes de liberación lenta?',
              options: ['Más baratos', 'Acción inmediata', 'Menos aplicaciones necesarias', 'Más concentrados'],
              correct: 2,
              explanation: 'Los fertilizantes de liberación lenta requieren menos aplicaciones y reducen la lixiviación.'
            }
          ]
        }
      ]
    },
    {
      id: 'harvest-postharvest',
      title: '🌾 Cosecha y Postcosecha',
      description: 'Técnicas de recolección, almacenamiento y conservación',
      lessons: [
        {
          id: 'harvest-timing',
          title: 'Momento de Cosecha',
          icon: 'clock',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué es la madurez fisiológica?',
              options: ['Cuando el fruto está verde', 'Cuando el fruto completa su desarrollo', 'Cuando el fruto está blando', 'Cuando el fruto cae del árbol'],
              correct: 1,
              explanation: 'La madurez fisiológica es cuando el fruto ha completado su desarrollo y puede continuar madurando después de la cosecha.'
            },
            {
              type: 'fill-blank',
              question: 'La madurez _____ es cuando el producto alcanza las características deseadas para el consumo.',
              answer: 'comercial',
              alternatives: ['de consumo', 'organoléptica'],
              explanation: 'La madurez comercial es el punto óptimo para la cosecha según el mercado destino.'
            },
            {
              type: 'true-false',
              question: 'Todos los frutos deben cosecharse en madurez completa.',
              correct: false,
              explanation: 'Algunos frutos como plátanos y tomates se cosechan antes para facilitar transporte y almacenamiento.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué indica el cambio de color en muchas frutas?',
              options: ['Enfermedad', 'Falta de agua', 'Maduración', 'Exceso de fertilizante'],
              correct: 2,
              explanation: 'El cambio de color es un indicador común de maduración en frutas y hortalizas.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál NO es un índice de madurez?',
              options: ['Contenido de azúcar (°Brix)', 'Firmeza', 'Color', 'Precio de mercado'],
              correct: 3,
              explanation: 'Los índices de madurez son características físicas y químicas del producto, no económicas.'
            }
          ]
        },
        {
          id: 'harvest-techniques',
          title: 'Técnicas de Cosecha',
          icon: 'harvest',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Cuál es la mejor hora para cosechar la mayoría de productos?',
              options: ['Mediodía', 'Tarde', 'Temprano en la mañana', 'No importa'],
              correct: 2,
              explanation: 'Cosechar temprano en la mañana reduce el estrés por calor y mantiene mejor la calidad del producto.'
            },
            {
              type: 'fill-blank',
              question: 'El daño _____ durante la cosecha reduce significativamente la vida útil del producto.',
              answer: 'mecánico',
              alternatives: ['físico', 'por golpes'],
              explanation: 'El daño mecánico (golpes, cortes, presión) acelera el deterioro y permite entrada de patógenos.'
            },
            {
              type: 'true-false',
              question: 'Es recomendable cosechar con herramientas limpias y afiladas.',
              correct: true,
              explanation: 'Herramientas limpias y afiladas reducen daños y contaminación del producto.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué se debe evitar durante la cosecha manual?',
              options: ['Usar guantes', 'Tirar los productos', 'Usar tijeras', 'Cosechar temprano'],
              correct: 1,
              explanation: 'Tirar o dejar caer los productos causa daño mecánico que reduce calidad y vida útil.'
            },
            {
              type: 'multiple-choice',
              question: '¿Por qué es importante la cosecha selectiva?',
              options: ['Es más rápida', 'Permite cosechar solo productos maduros', 'Es más barata', 'Requiere menos personal'],
              correct: 1,
              explanation: 'La cosecha selectiva permite recolectar solo productos en el punto óptimo de madurez.'
            }
          ]
        },
        {
          id: 'storage-preservation',
          title: 'Almacenamiento y Conservación',
          icon: 'box',
          xp: 50,
          questions: [
            {
              type: 'multiple-choice',
              question: '¿Qué es la cadena de frío?',
              options: ['Congelar productos', 'Mantener temperatura constante baja', 'Refrigerar solo frutas', 'Almacenar en invierno'],
              correct: 1,
              explanation: 'La cadena de frío es mantener temperatura controlada y constante desde cosecha hasta consumidor.'
            },
            {
              type: 'fill-blank',
              question: 'El _____ es un gas natural que acelera la maduración de frutas.',
              answer: 'etileno',
              alternatives: ['eteno'],
              explanation: 'El etileno es una hormona vegetal gaseosa que regula la maduración y senescencia.'
            },
            {
              type: 'true-false',
              question: 'Todas las frutas y hortalizas deben almacenarse juntas.',
              correct: false,
              explanation: 'Productos que producen etileno (manzanas, plátanos) pueden acelerar la maduración de otros productos.'
            },
            {
              type: 'multiple-choice',
              question: '¿Qué factor NO afecta la vida útil postcosecha?',
              options: ['Temperatura', 'Humedad relativa', 'Color del empaque', 'Ventilación'],
              correct: 2,
              explanation: 'Temperatura, humedad y ventilación son críticos; el color del empaque es menos relevante.'
            },
            {
              type: 'multiple-choice',
              question: '¿Cuál es el rango ideal de humedad relativa para la mayoría de hortalizas?',
              options: ['30-40%', '50-60%', '85-95%', '100%'],
              correct: 2,
              explanation: 'La mayoría de hortalizas requieren 85-95% de humedad relativa para prevenir deshidratación.'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// Achievements Data
// ============================================

const achievementsData = [
  {
    id: 'first-lesson',
    title: 'Primera Lección',
    description: 'Completa tu primera lección',
    icon: 'book',
    condition: (state) => state.user.completedLessons.length >= 1
  },
  {
    id: 'five-lessons',
    title: 'Estudiante Dedicado',
    description: 'Completa 5 lecciones',
    icon: 'book',
    condition: (state) => state.user.completedLessons.length >= 5
  },
  {
    id: 'ten-lessons',
    title: 'Experto en Agronomía',
    description: 'Completa 10 lecciones',
    icon: 'trophy',
    condition: (state) => state.user.completedLessons.length >= 10
  },
  {
    id: 'streak-3',
    title: 'Racha de Fuego',
    description: 'Mantén una racha de 3 días',
    icon: 'fire',
    condition: (state) => state.user.streak >= 3
  },
  {
    id: 'streak-7',
    title: 'Semana Perfecta',
    description: 'Mantén una racha de 7 días',
    icon: 'star',
    condition: (state) => state.user.streak >= 7
  },
  {
    id: 'level-5',
    title: 'Agricultor Nivel 5',
    description: 'Alcanza el nivel 5',
    icon: 'star',
    condition: (state) => state.user.level >= 5
  },
  {
    id: 'perfect-lesson',
    title: 'Lección Perfecta',
    description: 'Completa una lección sin errores',
    icon: 'check',
    condition: (state) => state.user.totalCorrect > 0 && state.user.totalAnswered > 0
  },
  {
    id: 'soil-master',
    title: 'Maestro del Suelo',
    description: 'Completa todas las lecciones de Ciencia del Suelo',
    icon: 'soil',
    condition: (state) => {
      const soilLessons = lessonsData.units[0].lessons.map(l => l.id);
      return soilLessons.every(id => state.user.completedLessons.includes(id));
    }
  }
];

// ============================================
// Initialization
// ============================================

function init() {
  if (!appState.currentUser) {
    initAuth();
    return;
  }

  updateStreak();
  renderLearningPath();
  renderAchievements();
  renderStatistics();
  renderLeaderboard();
  renderDailyChallenge();
  renderStaticIcons();
  updateUI();
  setupEventListeners();

  // Load settings
  document.getElementById('daily-goal').value = appState.user.dailyGoal || 100;
  document.getElementById('sound-effects').checked = appState.user.soundEffects !== false;
  document.getElementById('notifications').checked = appState.user.notifications !== false;
}

// ============================================
// State Persistence
// ============================================

function saveState() {
  saveUserData();
}

function loadState() {
  // State is loaded via loadUserData in authentication
}

function updateStreak() {
  const today = new Date().toDateString();
  const lastVisit = appState.user.lastVisit;

  if (lastVisit) {
    const lastDate = new Date(lastVisit);
    const daysDiff = Math.floor((new Date(today) - new Date(lastDate.toDateString())) / (1000 * 60 * 60 * 24));

    if (daysDiff === 1) {
      appState.user.streak++;
      appState.user.daysActive++;
    } else if (daysDiff > 1) {
      appState.user.streak = 1;
    }

    // Update best streak
    if (appState.user.streak > (appState.user.bestStreak || 0)) {
      appState.user.bestStreak = appState.user.streak;
    }
  } else {
    appState.user.streak = 1;
    appState.user.daysActive = 1;
    appState.user.bestStreak = 1;
  }

  appState.user.lastVisit = today;
  saveState();
}

// ============================================
// UI Rendering
// ============================================

function updateUI() {
  document.getElementById('streak-count').textContent = appState.user.streak;
  document.getElementById('xp-count').textContent = appState.user.xp;
  document.getElementById('hearts-count').textContent = appState.user.hearts;
  document.getElementById('level-count').textContent = appState.user.level;

  // Profile screen
  document.getElementById('profile-level').textContent = appState.user.level;
  document.getElementById('profile-xp').textContent = appState.user.xp;
  document.getElementById('profile-streak').textContent = appState.user.streak;
  document.getElementById('profile-completed').textContent = appState.user.completedLessons.length;

  const accuracy = appState.user.totalAnswered > 0
    ? Math.round((appState.user.totalCorrect / appState.user.totalAnswered) * 100)
    : 0;
  document.getElementById('profile-accuracy').textContent = accuracy + '%';
}


function renderLearningPath() {
  // Update AI Course Info
  const aiCourseInfo = document.getElementById('ai-course-info');
  const aiCourseTitle = document.getElementById('ai-course-title');
  const aiCourseProgress = document.getElementById('ai-course-progress');

  if (appState.aiCourse && appState.aiCourse.inProgress) {
    aiCourseInfo.style.display = 'flex';
    aiCourseTitle.textContent = `🤖 Curso: ${appState.aiCourse.topic}`;
    aiCourseProgress.textContent = `${appState.aiCourse.moduleCount} módulo(s) generado(s) | ${appState.aiCourse.moduleCount * 4} niveles totales`;
  } else {
    aiCourseInfo.style.display = 'none';
  }

  const container = document.getElementById('learning-path-container');
  container.innerHTML = '';

  // Filter units based on whether user has AI courses
  let unitsToRender = lessonsData.units;

  if (appState.user.hasAICourses) {
    // Only show AI-generated modules
    unitsToRender = lessonsData.units.filter(unit => unit.isAIGenerated);
  }

  unitsToRender.forEach(unit => {
    const unitDiv = document.createElement('div');
    unitDiv.className = 'unit';

    unitDiv.innerHTML = `
      <div class="unit-header">
        <h2 class="unit-title">${unit.title}</h2>
        <p class="unit-description">${unit.description}</p>
      </div>
      <div class="lessons-grid" id="unit-${unit.id}"></div>
    `;

    container.appendChild(unitDiv);

    const lessonsGrid = document.getElementById(`unit-${unit.id}`);

    unit.lessons.forEach((lesson, index) => {
      const isCompleted = appState.user.completedLessons.includes(lesson.id);
      const isLocked = index > 0 && !appState.user.completedLessons.includes(unit.lessons[index - 1].id);

      const lessonCard = document.createElement('div');
      lessonCard.className = `lesson-card ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''}`;

      lessonCard.innerHTML = `
        <span class="lesson-icon">${getIcon(lesson.icon, { class: 'icon-' + lesson.icon })}</span>
        <h3 class="lesson-title">${lesson.title}</h3>
        <div class="lesson-progress">
          <span class="lesson-xp">+${lesson.xp} XP</span>
        </div>
        ${isLocked ? `<span class="lock-icon">${getIcon('lock')}</span>` : ''}
        ${isCompleted ? `<span class="check-icon">${getIcon('check')}</span>` : ''}
      `;

      if (!isLocked) {
        lessonCard.addEventListener('click', () => startLesson(unit.id, lesson.id));
      }

      lessonsGrid.appendChild(lessonCard);
    });
  });
}

function renderAchievements() {
  const container = document.getElementById('achievements-container');
  container.innerHTML = '';

  achievementsData.forEach(achievement => {
    const isUnlocked = achievement.condition(appState);

    const card = document.createElement('div');
    card.className = `achievement-card ${isUnlocked ? '' : 'locked'}`;

    card.innerHTML = `
      <div class="achievement-icon">${getIcon(achievement.icon, { class: 'icon-' + achievement.icon })}</div>
      <h3 class="achievement-title">${achievement.title}</h3>
      <p class="achievement-description">${achievement.description}</p>
    `;

    container.appendChild(card);
  });
}

// ============================================
// Lesson Logic
// ============================================

function startLesson(unitId, lessonId) {
  const unit = lessonsData.units.find(u => u.id === unitId);
  const lesson = unit.lessons.find(l => l.id === lessonId);

  appState.currentLesson = { unitId, lessonId, lesson };
  appState.currentQuestionIndex = 0;
  appState.lessonAnswers = [];
  appState.user.hearts = 5;

  switchScreen('lesson');
  renderQuestion();
  updateUI();
}

function renderQuestion() {
  const lesson = appState.currentLesson.lesson;
  const questionIndex = appState.currentQuestionIndex;
  const question = lesson.questions[questionIndex];

  // Update progress
  const progress = ((questionIndex) / lesson.questions.length) * 100;
  document.getElementById('progress-fill').style.width = progress + '%';
  document.getElementById('question-progress').textContent = `${questionIndex + 1}/${lesson.questions.length}`;

  // Clear previous question
  const container = document.getElementById('question-container');
  container.innerHTML = '';

  // Question type badge
  const typeBadge = document.createElement('span');
  typeBadge.className = 'question-type';
  typeBadge.textContent = getQuestionTypeLabel(question.type);
  container.appendChild(typeBadge);

  // Question text
  const questionText = document.createElement('h2');
  questionText.className = 'question-text';
  questionText.textContent = question.question;
  container.appendChild(questionText);

  // Render based on type
  if (question.type === 'multiple-choice' || question.type === 'true-false') {
    renderMultipleChoice(question, container);
  } else if (question.type === 'fill-blank') {
    renderFillBlank(question, container);
  }

  // Hide feedback, show check button
  document.getElementById('feedback').classList.remove('show');
  document.getElementById('check-btn').classList.remove('hidden');
  document.getElementById('check-btn').disabled = true;
  document.getElementById('continue-btn').classList.add('hidden');
}

function getQuestionTypeLabel(type) {
  const labels = {
    'multiple-choice': 'Selección Múltiple',
    'true-false': 'Verdadero o Falso',
    'fill-blank': 'Completar'
  };
  return labels[type] || type;
}

// ============================================
// Static Icons Rendering
// ============================================

function renderStaticIcons() {
  // Logo
  const logoIcon = document.querySelector('.logo-icon');
  if (logoIcon) logoIcon.innerHTML = getIcon('logo');

  // Header Stats
  const streakIcon = document.querySelector('.streak-flame');
  if (streakIcon) streakIcon.innerHTML = getIcon('fire');

  const xpIcon = document.querySelector('.xp-star');
  if (xpIcon) xpIcon.innerHTML = getIcon('star');

  const heartsIcon = document.querySelector('.hearts-icon');
  if (heartsIcon) heartsIcon.innerHTML = getIcon('heart');

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.innerHTML = getIcon('door');
}

function renderMultipleChoice(question, container) {
  const optionsDiv = document.createElement('div');
  optionsDiv.className = 'options';

  const options = question.type === 'true-false'
    ? ['Verdadero', 'Falso']
    : question.options;

  options.forEach((option, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = option;
    btn.dataset.index = index;

    btn.addEventListener('click', () => {
      document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      document.getElementById('check-btn').disabled = false;
    });

    optionsDiv.appendChild(btn);
  });

  container.appendChild(optionsDiv);
}

function renderFillBlank(question, container) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'input-answer';
  input.placeholder = 'Escribe tu respuesta...';
  input.id = 'fill-blank-input';

  input.addEventListener('input', () => {
    document.getElementById('check-btn').disabled = input.value.trim() === '';
  });

  container.appendChild(input);
}

function checkAnswer() {
  const lesson = appState.currentLesson.lesson;
  const question = lesson.questions[appState.currentQuestionIndex];

  let userAnswer;
  let isCorrect = false;

  if (question.type === 'multiple-choice' || question.type === 'true-false') {
    const selected = document.querySelector('.option-btn.selected');
    if (!selected) return;

    userAnswer = parseInt(selected.dataset.index);

    if (question.type === 'true-false') {
      isCorrect = (userAnswer === 0 && question.correct === true) ||
        (userAnswer === 1 && question.correct === false);
    } else {
      isCorrect = userAnswer === question.correct;
    }

    // Visual feedback
    if (isCorrect) {
      selected.classList.add('correct');
    } else {
      selected.classList.add('incorrect');
      const correctBtn = document.querySelectorAll('.option-btn')[question.correct];
      if (correctBtn) correctBtn.classList.add('correct');
    }
  } else if (question.type === 'fill-blank') {
    const input = document.getElementById('fill-blank-input');
    userAnswer = input.value.trim().toLowerCase();

    const correctAnswers = [question.answer.toLowerCase(), ...(question.alternatives || []).map(a => a.toLowerCase())];
    isCorrect = correctAnswers.includes(userAnswer);

    input.style.borderColor = isCorrect ? 'var(--success)' : 'var(--error)';
  }

  // Update stats
  appState.lessonAnswers.push({ question: appState.currentQuestionIndex, correct: isCorrect });
  appState.user.totalAnswered++;

  if (isCorrect) {
    appState.user.totalCorrect++;
    appState.user.xp += 10;
  } else {
    appState.user.hearts = Math.max(0, appState.user.hearts - 1);
  }

  // Show feedback
  showFeedback(isCorrect, question.explanation);

  // Update UI
  updateUI();
  saveState();

  // Hide check button, show continue
  document.getElementById('check-btn').classList.add('hidden');
  document.getElementById('continue-btn').classList.remove('hidden');
}

function showFeedback(isCorrect, explanation) {
  const feedback = document.getElementById('feedback');
  const title = document.getElementById('feedback-title');
  const text = document.getElementById('feedback-text');

  feedback.className = 'feedback show ' + (isCorrect ? 'correct' : 'incorrect');
  title.textContent = isCorrect ? '¡Correcto! 🎉' : 'Incorrecto 😔';
  text.textContent = explanation;
}

function continueLesson() {
  appState.currentQuestionIndex++;

  const lesson = appState.currentLesson.lesson;

  if (appState.currentQuestionIndex >= lesson.questions.length) {
    completeLesson();
  } else {
    renderQuestion();
  }
}

function completeLesson() {
  const lesson = appState.currentLesson.lesson;
  const correctAnswers = appState.lessonAnswers.filter(a => a.correct).length;
  const totalQuestions = lesson.questions.length;
  const accuracy = Math.round((correctAnswers / totalQuestions) * 100);

  // Award XP
  const bonusXP = 50;
  appState.user.xp += bonusXP;

  // Update level
  appState.user.level = Math.floor(appState.user.xp / 100) + 1;

  // Mark as completed
  if (!appState.user.completedLessons.includes(lesson.id)) {
    appState.user.completedLessons.push(lesson.id);
  }

  // Update study time (estimate 2 minutes per lesson)
  appState.user.studyTime = (appState.user.studyTime || 0) + 2;

  saveState();

  // Check daily challenge
  checkDailyChallenge();

  // Show completion modal
  document.getElementById('completion-xp').textContent = '+' + (correctAnswers * 10 + bonusXP);
  document.getElementById('completion-accuracy').textContent = accuracy + '%';
  document.getElementById('completion-modal').classList.add('show');
}

function closeCompletionModal() {
  document.getElementById('completion-modal').classList.remove('show');
  switchScreen('learning-path');
  renderLearningPath();
  renderAchievements();
  updateUI();
}

function skipQuestion() {
  continueLesson();
}

// ============================================
// Navigation
// ============================================

function switchScreen(screenName) {
  appState.currentScreen = screenName;

  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });

  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.remove('active');
  });

  const screenMap = {
    'learning-path': 'learning-path-screen',
    'lesson': 'lesson-screen',
    'profile': 'profile-screen',
    'achievements': 'achievements-screen',
    'statistics': 'statistics-screen',
    'leaderboard': 'leaderboard-screen',
    'daily-challenge': 'daily-challenge-screen',
    'settings': 'settings-screen',
    'ai-generator': 'ai-generator-screen',
    'report': 'report-screen'
  };

  const screenId = screenMap[screenName];
  if (screenId) {
    document.getElementById(screenId).classList.add('active');
  }

  const tabMap = {
    'learning-path': 0,
    'statistics': 1,
    'leaderboard': 2,
    'daily-challenge': 3,
    'profile': 4,
    'achievements': 5,
    'settings': 6,
    'ai-generator': 7,
    'report': 8
  };

  if (tabMap[screenName] !== undefined) {
    document.querySelectorAll('.nav-tab')[tabMap[screenName]].classList.add('active');
  }

  // Render content for specific screens
  if (screenName === 'statistics') {
    renderStatistics();
  } else if (screenName === 'leaderboard') {
    renderLeaderboard();
  } else if (screenName === 'daily-challenge') {
    renderDailyChallenge();
  } else if (screenName === 'report') {
    renderProgressReport();
  }
}

// ============================================
// Event Listeners
// ============================================

// ============================================
// AI Course Generator
// ============================================

async function handleGenerateCourse() {
  const topicInput = document.getElementById('ai-topic');
  const errorDiv = document.getElementById('ai-error');
  const btn = document.getElementById('generate-course-btn');

  const topic = topicInput.value.trim();

  // Validation
  if (!topic) {
    errorDiv.textContent = 'Por favor ingresa un tema para el curso.';
    return;
  }

  // Verificar que AI Service esté configurado
  if (!aiService.isConfigured) {
    errorDiv.innerHTML = `
      <strong>⚠️ API Key no configurada</strong><br>
      Por favor configura tu API key en el archivo <code>config.js</code><br>
      <small>Revisa las instrucciones en el archivo para obtener tu API key.</small>
    `;
    errorDiv.style.color = 'var(--error)';
    return;
  }

  errorDiv.textContent = '';
  btn.disabled = true;
  btn.innerHTML = '🔮 Generando Módulo 1 con IA...';

  try {
    // Iniciar curso progresivo - Módulo 1
    const moduleData = await aiService.generateModule(topic, 1, []);

    // Guardar estado del curso
    appState.aiCourse = {
      topic: topic,
      moduleCount: 1,
      inProgress: true,
      modules: [moduleData]
    };

    // Generar el curso con los datos de la IA
    generateCourseFromAI(moduleData, topic);

    // Guardar estado
    saveUserData();

    btn.disabled = false;
    btn.innerHTML = '🌟 Generar Nuevo Curso';

    // Reset input
    topicInput.value = '';

    // Switch to learning path
    switchScreen('learning-path');
    alert(`¡Módulo 1 de "${topic}" generado con IA! 🎉\n\nCompleta los 4 niveles y presiona "Continuar Curso" para generar el siguiente módulo más avanzado.`);

  } catch (error) {
    console.error('Error generando módulo:', error);
    errorDiv.innerHTML = `
      <strong>❌ Error al generar módulo:</strong><br>
      ${error.message}<br>
      <small>Revisa la consola (F12) para más detalles.</small>
    `;
    errorDiv.style.color = 'var(--error)';
    btn.disabled = false;
    btn.innerHTML = '🌟 Generar Nuevo Curso';
  }
}

function generateCourseFromAI(moduleData, topic) {
  // Mark that AI courses have been generated
  appState.user.hasAICourses = true;
  saveUserData();

  const moduleNumber = appState.aiCourse.moduleCount;
  const newUnitId = `ai-unit-${topic.replace(/\s+/g, '-')}-module-${moduleNumber}`;
  const newUnit = {
    id: newUnitId,
    title: `${moduleData.title}`,
    description: moduleData.description,
    isAIGenerated: true,
    aiCourseTopic: topic,
    moduleNumber: moduleNumber,
    lessons: []
  };

  // Convertir niveles de IA a formato de lecciones
  moduleData.levels.forEach((level, index) => {
    // Usar IconMapper para obtener iconos basados en el tema
    const iconName = IconMapper ? IconMapper.getTopicBasedIcon(topic, index + 1) : getLessonIcon(index + 1);

    newUnit.lessons.push({
      id: `${newUnitId}-lesson-${index + 1}`,
      title: level.title,
      icon: iconName,
      xp: 50,
      questions: level.questions.map(q => {
        // Asegurar que las preguntas tengan el formato correcto
        if (q.type === 'multiple-choice') {
          return {
            type: 'multiple-choice',
            question: q.question,
            options: q.options,
            correct: q.correct,
            explanation: q.explanation
          };
        } else if (q.type === 'true-false') {
          return {
            type: 'true-false',
            question: q.question,
            correct: q.correct,
            explanation: q.explanation
          };
        } else if (q.type === 'fill-blank') {
          return {
            type: 'fill-blank',
            question: q.question,
            answer: q.answer,
            alternatives: q.alternatives || [],
            explanation: q.explanation
          };
        }
        return q;
      })
    });
  });

  // Add to data
  lessonsData.units.push(newUnit);

  // Re-render
  renderLearningPath();
}

function generateCourse(topic, levels) {
  // Mark that AI courses have been generated
  appState.user.hasAICourses = true;
  saveUserData();

  const newUnitId = `ai-unit-${Date.now()}`;
  const newUnit = {
    id: newUnitId,
    title: `🤖 ${topic}`,
    description: `Módulo personalizado sobre ${topic} generado por IA`,
    isAIGenerated: true,
    lessons: []
  };

  // Generate lessons for this module
  for (let i = 1; i <= levels; i++) {
    newUnit.lessons.push({
      id: `${newUnitId}-lesson-${i}`,
      title: `Nivel ${i}: ${topic}`,
      icon: getLessonIcon(i),
      xp: 50,
      questions: generateQuestionsForLesson(topic, i)
    });
  }

  // Add to data
  lessonsData.units.push(newUnit);

  // Re-render
  renderLearningPath();
}

function getLessonIcon(lessonNumber) {
  const icons = ['🌱', '🌿', '🌾', '🌻', '🌳', '🍀', '🌺', '🌸', '🌼', '🌷'];
  return icons[(lessonNumber - 1) % icons.length];
}

function generateQuestionsForLesson(topic, lessonNumber) {
  return [
    {
      type: 'multiple-choice',
      question: `¿Cuál es un aspecto fundamental de ${topic} en el nivel ${lessonNumber}?`,
      options: [
        `Principio básico de ${topic}`,
        `Técnica avanzada`,
        `Concepto secundario`,
        `Aplicación práctica`
      ],
      correct: 0,
      explanation: `El principio básico es fundamental para entender ${topic} en este nivel.`
    },
    {
      type: 'true-false',
      question: `¿${topic} requiere conocimientos previos para el nivel ${lessonNumber}?`,
      correct: lessonNumber > 1,
      explanation: lessonNumber > 1
        ? 'Los niveles avanzados requieren conocimientos de niveles anteriores.'
        : 'El nivel inicial no requiere conocimientos previos.'
    },
    {
      type: 'fill-blank',
      question: `El concepto más importante de ${topic} es la _____.`,
      answer: 'práctica',
      alternatives: ['aplicacion', 'aplicación', 'experiencia'],
      explanation: `La práctica es esencial para dominar ${topic}.`
    },
    {
      type: 'multiple-choice',
      question: `¿Qué herramienta es más útil para ${topic}?`,
      options: [
        'Herramienta especializada',
        'Equipo básico',
        'Tecnología moderna',
        'Métodos tradicionales'
      ],
      correct: 0,
      explanation: `Las herramientas especializadas optimizan el trabajo en ${topic}.`
    },
    {
      type: 'true-false',
      question: `¿${topic} es aplicable en la agricultura moderna?`,
      correct: true,
      explanation: `${topic} tiene múltiples aplicaciones en la agricultura contemporánea.`
    }
  ];
}

// Continuar curso progresivo con siguiente módulo
async function handleContinueCourse() {
  if (!appState.aiCourse.inProgress) {
    alert('No hay un curso en progreso. Genera uno nuevo desde la sección de IA.');
    return;
  }

  const topic = appState.aiCourse.topic;
  const nextModuleNumber = appState.aiCourse.moduleCount + 1;
  const previousModules = appState.aiCourse.modules;

  // Mostrar loading (podemos usar un modal o cambiar el botón)
  const continueBtn = document.getElementById('continue-course-btn');
  if (continueBtn) {
    continueBtn.disabled = true;
    continueBtn.innerHTML = `🔮 Generando Módulo ${nextModuleNumber}...`;
  }

  try {
    // Generar siguiente módulo con contexto
    const moduleData = await aiService.generateModule(topic, nextModuleNumber, previousModules);

    // Actualizar estado del curso
    appState.aiCourse.moduleCount = nextModuleNumber;
    appState.aiCourse.modules.push(moduleData);

    // Generar el curso en la interfaz
    generateCourseFromAI(moduleData, topic);

    // Guardar estado
    saveUserData();

    if (continueBtn) {
      continueBtn.disabled = false;
      continueBtn.innerHTML = '➕ Continuar Curso';
    }

    alert(`¡Módulo ${nextModuleNumber} generado! 🎉\n\nAhora tienes ${appState.aiCourse.moduleCount} módulos de "${topic}".`);

  } catch (error) {
    console.error('Error generando siguiente módulo:', error);
    alert(`Error al generar módulo: ${error.message}\n\nRevisa la consola para más detalles.`);

    if (continueBtn) {
      continueBtn.disabled = false;
      continueBtn.innerHTML = '➕ Continuar Curso';
    }
  }
}

// Finalizar curso AI actual (mantener los módulos creados)
function finishAICourse() {
  if (!appState.aiCourse || !appState.aiCourse.inProgress) {
    return;
  }

  const courseName = appState.aiCourse.topic;
  const modulesCount = appState.aiCourse.moduleCount;

  if (!confirm(`¿Finalizar el curso de "${courseName}"?\n\nSe han generado ${modulesCount} módulos con ${modulesCount * 4} niveles totales.\n\nLos módulos se mantendrán, pero podrás iniciar un nuevo curso.`)) {
    return;
  }

  // Reset aiCourse state pero mantener los módulos
  appState.aiCourse = {
    topic: '',
    moduleCount: 0,
    inProgress: false,
    modules: []
  };

  saveUserData();
  renderLearningPath();

  alert(`✅ Curso de "${courseName}" finalizado.\n\nPuedes iniciar un nuevo curso cuando quieras.`);
}

function restoreOriginalModules() {
  if (!confirm('¿Estás seguro de que quieres eliminar todos los módulos generados por IA y restaurar los módulos originales de AgroLingo?')) {
    return;
  }

  // Remove all AI-generated units
  lessonsData.units = lessonsData.units.filter(unit => !unit.isAIGenerated);

  // Reset flags and aiCourse state
  appState.user.hasAICourses = false;
  appState.aiCourse = {
    topic: '',
    moduleCount: 0,
    inProgress: false,
    modules: []
  };
  saveUserData();
  // Clear custom units from storage
  saveCustomLessons();

  // Re-render
  renderLearningPath();

  // Switch to learning path
  switchScreen('learning-path');

  alert('✅ Módulos originales de AgroLingo restaurados correctamente.');
}




function setupEventListeners() {
  // Hamburger menu functionality (Mobile)
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navTabs = document.querySelector('.nav-tabs');
  const navOverlay = document.getElementById('nav-overlay');

  function toggleMobileMenu() {
    navTabs.classList.toggle('active');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navTabs.classList.contains('active') ? 'hidden' : '';
  }

  function closeMobileMenu() {
    navTabs.classList.remove('active');
    navOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', toggleMobileMenu);
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMobileMenu);
  }

  // Logout button (only available after login)
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  // Navigation tabs
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const screen = tab.dataset.screen;
      switchScreen(screen);
      updateUI();
      closeMobileMenu(); // Close mobile menu when tab is clicked
    });
  });

  // Lesson buttons
  document.getElementById('check-btn').addEventListener('click', checkAnswer);
  document.getElementById('continue-btn').addEventListener('click', continueLesson);
  document.getElementById('skip-btn').addEventListener('click', skipQuestion);

  // Completion modal
  document.getElementById('completion-continue-btn').addEventListener('click', closeCompletionModal);

  // Settings buttons
  document.getElementById('save-profile-btn').addEventListener('click', saveProfileSettings);
  document.getElementById('delete-account-btn').addEventListener('click', deleteAccount);

  // Save preferences on change
  document.getElementById('daily-goal').addEventListener('change', savePreferences);
  document.getElementById('sound-effects').addEventListener('change', savePreferences);
  document.getElementById('notifications').addEventListener('change', savePreferences);

  // AI Generator
  const generateBtn = document.getElementById('generate-course-btn');
  if (generateBtn) {
    generateBtn.addEventListener('click', handleGenerateCourse);
  }

  // Continue AI Course
  const continueBtn = document.getElementById('continue-course-btn');
  if (continueBtn) {
    continueBtn.addEventListener('click', handleContinueCourse);
  }

  // Finish AI Course
  const finishBtn = document.getElementById('finish-course-btn');
  if (finishBtn) {
    finishBtn.addEventListener('click', finishAICourse);
  }

  // Restore original modules button
  const restoreBtn = document.getElementById('restore-original-btn');
  if (restoreBtn) {
    restoreBtn.addEventListener('click', restoreOriginalModules);
  }

  // Leaderboard filters
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderLeaderboard();
    });
  });

  // Report - Download PDF button
  const downloadPdfBtn = document.getElementById('download-pdf-btn');
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', generateAndDownloadPDF);
  }

  // Backup/Restore - Export Progress
  const exportBtn = document.getElementById('export-progress-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', exportProgress);
  }

  // Backup/Restore - Import Progress
  const importBtn = document.getElementById('import-progress-btn');
  const importInput = document.getElementById('import-progress-input');

  if (importBtn && importInput) {
    importBtn.addEventListener('click', () => {
      importInput.click();
    });

    importInput.addEventListener('change', importProgress);
  }
}

// ============================================
// Progress Report & PDF Certificate System
// ============================================

function renderProgressReport() {
  const users = JSON.parse(localStorage.getItem('agroLingo_users') || '{}');
  const userProfile = users[appState.currentUser];

  if (!userProfile) return;

  // Update report statistics
  document.getElementById('report-xp').textContent = appState.user.xp || 0;
  document.getElementById('report-streak').textContent = appState.user.streak || 0;
  document.getElementById('report-completed').textContent = appState.user.completedLessons.length || 0;

  const accuracy = appState.user.totalAnswered > 0
    ? Math.round((appState.user.totalCorrect / appState.user.totalAnswered) * 100)
    : 0;
  document.getElementById('report-accuracy').textContent = `${accuracy}%`;

  // Update certificate preview
  document.getElementById('cert-preview-name').textContent = userProfile.name;

  // Count completed modules
  const completedModules = countCompletedModules();
  document.getElementById('cert-preview-modules').textContent = completedModules;
  document.getElementById('cert-preview-lessons').textContent = appState.user.completedLessons.length;
  document.getElementById('cert-preview-xp').textContent = appState.user.xp || 0;

  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  document.getElementById('cert-preview-date').textContent = currentDate;

  // Render modules breakdown
  renderModulesBreakdown();
}

function countCompletedModules() {
  let completedCount = 0;

  lessonsData.units.forEach(unit => {
    const allLessonsCompleted = unit.lessons.every(lesson =>
      appState.user.completedLessons.includes(lesson.id)
    );
    if (allLessonsCompleted) {
      completedCount++;
    }
  });

  return completedCount;
}

function renderModulesBreakdown() {
  const container = document.getElementById('modules-breakdown');
  const completedUnits = [];

  lessonsData.units.forEach(unit => {
    const completedLessons = unit.lessons.filter(lesson =>
      appState.user.completedLessons.includes(lesson.id)
    );

    if (completedLessons.length > 0) {
      completedUnits.push({
        title: unit.title,
        icon: unit.lessons[0]?.icon || '📚',
        completed: completedLessons.length,
        total: unit.lessons.length
      });
    }
  });

  if (completedUnits.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: var(--gray-700); padding: 2rem;">Aún no has completado ningún módulo. ¡Comienza a aprender!</p>';
    return;
  }

  container.innerHTML = completedUnits.map(unit => `
    <div class="module-item">
      <div class="module-item-icon">${unit.icon}</div>
      <div class="module-item-info">
        <div class="module-item-title">${unit.title}</div>
        <div class="module-item-meta">${unit.completed}/${unit.total} lecciones completadas</div>
      </div>
      ${unit.completed === unit.total ? '<div class="module-item-icon">✅</div>' : ''}
    </div>
  `).join('');
}

async function generateAndDownloadPDF() {
  const users = JSON.parse(localStorage.getItem('agroLingo_users') || '{}');
  const userProfile = users[appState.currentUser];

  if (!userProfile) {
    alert('Error: No se pudo cargar el perfil del usuario');
    return;
  }

  // Get jsPDF from window
  const { jsPDF } = window.jspdf;

  if (!jsPDF) {
    alert('Error: jsPDF no está cargado. Por favor recarga la página.');
    return;
  }

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ===== BACKGROUND GRADIENT =====
  // Subtle green gradient background
  doc.setFillColor(245, 255, 245); // Very light green
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // ===== DECORATIVE BORDERS =====
  // Outer border - Green
  doc.setDrawColor(45, 71, 34); // Primary green
  doc.setLineWidth(4);
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16);

  // Inner border - Gold
  doc.setDrawColor(252, 191, 10); // Yellow accent
  doc.setLineWidth(2);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

  // Decorative corner elements
  doc.setFillColor(252, 191, 10);
  const cornerSize = 8;
  // Top-left corner
  doc.circle(15, 15, cornerSize, 'F');
  // Top-right corner
  doc.circle(pageWidth - 15, 15, cornerSize, 'F');
  // Bottom-left corner
  doc.circle(15, pageHeight - 15, cornerSize, 'F');
  // Bottom-right corner
  doc.circle(pageWidth - 15, pageHeight - 15, cornerSize, 'F');

  // ===== HEADER =====
  // Logo Image
  try {
    // Load logo image
    const logoImg = new Image();
    logoImg.src = 'logo.jpg';

    // Wait for image to load
    await new Promise((resolve, reject) => {
      logoImg.onload = resolve;
      logoImg.onerror = reject;
    });

    // Add logo to PDF (left side)
    const logoSize = 20; // 20mm
    const logoX = (pageWidth / 2) - 45; // Position to the left
    const logoY = 18;
    doc.addImage(logoImg, 'JPEG', logoX, logoY, logoSize, logoSize);
  } catch (error) {
    console.error('Error loading logo:', error);
  }

  // AulaVerde text (right side of logo)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(36);
  doc.setTextColor(45, 71, 34);
  doc.text('AulaVerde', (pageWidth / 2) - 15, 32, { align: 'left' });

  // Title
  doc.setFontSize(26);
  doc.setTextColor(75, 75, 75);
  doc.text('CERTIFICADO DE PROGRESO', pageWidth / 2, 42, { align: 'center' });

  // Decorative line under title
  doc.setDrawColor(45, 71, 34);
  doc.setLineWidth(1);
  doc.line(60, 46, pageWidth - 60, 46);

  // Small decorative elements
  doc.setFillColor(252, 191, 10);
  doc.circle(58, 46, 2, 'F');
  doc.circle(pageWidth - 58, 46, 2, 'F');

  // ===== MAIN CONTENT =====
  // "This certificate is awarded to" text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.text('Este certificado se otorga a', pageWidth / 2, 60, { align: 'center' });

  // Student name - Highlighted
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(45, 71, 34);
  doc.text(userProfile.name, pageWidth / 2, 75, { align: 'center' });

  // Underline name with decorative style
  const nameWidth = doc.getTextWidth(userProfile.name);
  doc.setDrawColor(252, 191, 10);
  doc.setLineWidth(1.5);
  doc.line((pageWidth - nameWidth) / 2 - 5, 78, (pageWidth + nameWidth) / 2 + 5, 78);

  // Achievement text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(100, 100, 100);
  doc.text('Por completar con éxito los siguientes logros en AulaVerde', pageWidth / 2, 90, { align: 'center' });

  // ===== STATS SECTION =====
  const boxY = 100;
  const boxWidth = 60;
  const boxHeight = 30;
  const spacing = 12;
  const totalWidth = (boxWidth * 3) + (spacing * 2);
  let startX = (pageWidth - totalWidth) / 2;

  const completedModules = countCompletedModules();
  const accuracy = appState.user.totalAnswered > 0
    ? Math.round((appState.user.totalCorrect / appState.user.totalAnswered) * 100)
    : 0;

  // Helper function to draw stat box
  function drawStatBox(x, y, value, label, color) {
    // Box shadow
    doc.setFillColor(200, 200, 200);
    doc.roundedRect(x + 1, y + 1, boxWidth, boxHeight, 3, 3, 'F');

    // Box background
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(x, y, boxWidth, boxHeight, 3, 3, 'F');

    // Box border
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.5);
    doc.roundedRect(x, y, boxWidth, boxHeight, 3, 3, 'S');

    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(String(value), x + boxWidth / 2, y + 15, { align: 'center' });

    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(75, 75, 75);
    doc.text(label, x + boxWidth / 2, y + 24, { align: 'center' });
  }

  // Draw stat boxes
  drawStatBox(startX, boxY, completedModules, 'Módulos', [45, 71, 34]);
  drawStatBox(startX + boxWidth + spacing, boxY, appState.user.completedLessons.length, 'Lecciones', [76, 175, 80]);
  drawStatBox(startX + (boxWidth + spacing) * 2, boxY, appState.user.xp, 'XP Total', [252, 191, 10]);

  // ===== ADDITIONAL STATS =====
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  const statsText = `Precisión: ${accuracy}%  •  Racha: ${appState.user.streak} días  •  Nivel: ${appState.user.level}`;
  doc.text(statsText, pageWidth / 2, 145, { align: 'center' });

  // ===== QR CODE SECTION =====
  // Generate QR code data
  const qrData = JSON.stringify({
    app: 'AulaVerde',
    name: userProfile.name,
    email: appState.currentUser,
    xp: appState.user.xp,
    modules: completedModules,
    lessons: appState.user.completedLessons.length,
    date: new Date().toISOString().split('T')[0],
    id: Date.now()
  });

  try {
    // Create QR code using QRCode library
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, qrData, {
      width: 200,
      margin: 1,
      color: {
        dark: '#2D4722',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'H' // High error correction to allow logo overlay
    });

    // Get canvas context to add logo in center
    const ctx = qrCanvas.getContext('2d');

    // Load logo image
    const logoImg = new Image();
    logoImg.src = 'logo.jpg';

    await new Promise((resolve, reject) => {
      logoImg.onload = resolve;
      logoImg.onerror = reject;
    });

    // Calculate logo size (about 20% of QR code size)
    const logoSize = qrCanvas.width * 0.2;
    const logoX = (qrCanvas.width - logoSize) / 2;
    const logoY = (qrCanvas.height - logoSize) / 2;

    // Draw white background circle for logo
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(qrCanvas.width / 2, qrCanvas.height / 2, logoSize / 2 + 5, 0, 2 * Math.PI);
    ctx.fill();

    // Draw logo in center
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);

    // Add QR code to PDF
    const qrImage = qrCanvas.toDataURL('image/png');
    const qrSize = 35;
    const qrX = pageWidth - qrSize - 20;
    const qrY = pageHeight - qrSize - 20;

    // QR code background
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(qrX - 2, qrY - 2, qrSize + 4, qrSize + 4, 2, 2, 'F');

    // Add QR image
    doc.addImage(qrImage, 'PNG', qrX, qrY, qrSize, qrSize);

    // QR label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Escanea para verificar', qrX + qrSize / 2, qrY + qrSize + 6, { align: 'center' });
  } catch (error) {
    console.error('Error generating QR code:', error);
  }

  // ===== DATE AND SIGNATURE =====
  const currentDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Date
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text(`Emitido el ${currentDate}`, pageWidth / 2, pageHeight - 25, { align: 'center' });

  // Signature line
  doc.setDrawColor(100, 100, 100);
  doc.setLineWidth(0.5);
  const sigLineWidth = 60;
  doc.line((pageWidth - sigLineWidth) / 2, pageHeight - 18, (pageWidth + sigLineWidth) / 2, pageHeight - 18);

  // Signature label
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Director Académico', pageWidth / 2, pageHeight - 14, { align: 'center' });

  // ===== FOOTER =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(45, 71, 34);
  doc.text('AulaVerde - Aprende Agronomía de Forma Divertida', pageWidth / 2, pageHeight - 8, { align: 'center' });

  // ===== SAVE PDF =====
  const fileName = `AulaVerde_Certificado_${userProfile.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);

  // Show success message
  alert(`✅ ¡Certificado descargado exitosamente!\n\nArchivo: ${fileName}\n\nEl certificado incluye un código QR para verificación.`);
}

// ============================================
// Backup/Restore Progress System
// ============================================

function exportProgress() {
  const errorDiv = document.getElementById('backup-error');
  const successDiv = document.getElementById('backup-success');

  // Clear previous messages
  errorDiv.textContent = '';
  successDiv.textContent = '';
  successDiv.classList.remove('show');

  if (!appState.currentUser) {
    errorDiv.textContent = 'Error: No hay usuario activo';
    return;
  }

  try {
    // Gather all user data
    const users = JSON.parse(localStorage.getItem('agroLingo_users') || '{}');
    const userProfile = users[appState.currentUser];

    const backupData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      userEmail: appState.currentUser,
      userProfile: userProfile,
      userData: appState.user,
      aiCourse: appState.aiCourse,
      // Include AI-generated lessons data
      aiGeneratedUnits: lessonsData.units.filter(unit => unit.isAIGenerated)
    };

    // Convert to JSON string
    const jsonString = JSON.stringify(backupData, null, 2);

    // Create blob and download
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    // Create filename with date
    const date = new Date().toISOString().split('T')[0];
    const userName = userProfile?.name?.replace(/\s+/g, '_') || 'usuario';
    a.download = `AgroLingo_Backup_${userName}_${date}.json`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show success message
    successDiv.textContent = `✅ Progreso exportado exitosamente: ${a.download}`;
    successDiv.classList.add('show');

    // Hide success message after 5 seconds
    setTimeout(() => {
      successDiv.classList.remove('show');
    }, 5000);

  } catch (error) {
    console.error('Error exporting progress:', error);
    errorDiv.textContent = `❌ Error al exportar: ${error.message}`;
  }
}

function importProgress(event) {
  const errorDiv = document.getElementById('backup-error');
  const successDiv = document.getElementById('backup-success');

  // Clear previous messages
  errorDiv.textContent = '';
  successDiv.textContent = '';
  successDiv.classList.remove('show');

  const file = event.target.files[0];
  if (!file) return;

  // Validate file type
  if (!file.name.endsWith('.json')) {
    errorDiv.textContent = '❌ Error: El archivo debe ser un archivo JSON';
    event.target.value = ''; // Reset input
    return;
  }

  const reader = new FileReader();

  reader.onload = function (e) {
    try {
      const backupData = JSON.parse(e.target.result);

      // Validate backup data structure
      if (!backupData.version || !backupData.userEmail || !backupData.userData) {
        throw new Error('Formato de archivo inválido');
      }

      // Confirm import
      const confirmMsg = `¿Deseas restaurar el progreso de:\n\n` +
        `Usuario: ${backupData.userProfile?.name || backupData.userEmail}\n` +
        `Fecha de exportación: ${new Date(backupData.exportDate).toLocaleDateString('es-ES')}\n` +
        `XP: ${backupData.userData.xp || 0}\n` +
        `Lecciones completadas: ${backupData.userData.completedLessons?.length || 0}\n\n` +
        `⚠️ ADVERTENCIA: Esto sobrescribirá tu progreso actual.`;

      if (!confirm(confirmMsg)) {
        event.target.value = ''; // Reset input
        return;
      }

      // Restore user profile
      const users = JSON.parse(localStorage.getItem('agroLingo_users') || '{}');
      users[backupData.userEmail] = backupData.userProfile;
      localStorage.setItem('agroLingo_users', JSON.stringify(users));

      // Restore user data
      const userDataKey = `agroLingo_userData_${backupData.userEmail}`;
      localStorage.setItem(userDataKey, JSON.stringify(backupData.userData));

      // Restore AI Course State
      const aiCourseKey = `aulaVerde_aiCourse_${backupData.userEmail}`;
      const aiCourseData = backupData.aiCourse || {
        topic: '',
        moduleCount: 0,
        inProgress: false,
        modules: []
      };
      localStorage.setItem(aiCourseKey, JSON.stringify(aiCourseData));

      // Restore AI-generated lessons to storage
      if (backupData.aiGeneratedUnits) {
        const customUnitsKey = `aulaVerde_customUnits_${backupData.userEmail}`;
        localStorage.setItem(customUnitsKey, JSON.stringify(backupData.aiGeneratedUnits));
      }

      // Restore AI-generated units if any
      if (backupData.aiGeneratedUnits && backupData.aiGeneratedUnits.length > 0) {
        // Remove current AI units
        lessonsData.units = lessonsData.units.filter(unit => !unit.isAIGenerated);

        // Add restored AI units
        lessonsData.units.push(...backupData.aiGeneratedUnits);
      }

      // Update current state
      appState.user = { ...appState.user, ...backupData.userData };
      appState.aiCourse = backupData.aiCourse || {
        topic: '',
        moduleCount: 0,
        inProgress: false,
        modules: []
      };

      // If importing a different user, switch to that user
      if (backupData.userEmail !== appState.currentUser) {
        appState.currentUser = backupData.userEmail;
        localStorage.setItem('agroLingo_currentUser', backupData.userEmail);
      }

      // Save everything
      saveUserData();

      // Refresh UI
      updateUI();
      renderLearningPath();

      // Show success message
      successDiv.textContent = `✅ Progreso restaurado exitosamente. Recarga la página para ver todos los cambios.`;
      successDiv.classList.add('show');

      // Suggest page reload
      setTimeout(() => {
        if (confirm('¿Deseas recargar la página ahora para aplicar todos los cambios?')) {
          location.reload();
        }
      }, 2000);

    } catch (error) {
      console.error('Error importing progress:', error);
      errorDiv.textContent = `❌ Error al importar: ${error.message}`;
    }

    // Reset file input
    event.target.value = '';
  };

  reader.onerror = function () {
    errorDiv.textContent = '❌ Error al leer el archivo';
    event.target.value = '';
  };

  reader.readAsText(file);
}

// ============================================
// Start Application
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Set up authentication event listeners FIRST
  setupAuthEventListeners();

  // Then check authentication
  initAuth();
});

// Setup authentication event listeners immediately
function setupAuthEventListeners() {
  // Login button
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', login);
  }

  // Register button
  const registerBtn = document.getElementById('register-btn');
  if (registerBtn) {
    registerBtn.addEventListener('click', register);
  }

  // Show register form
  const showRegisterLink = document.getElementById('show-register');
  if (showRegisterLink) {
    showRegisterLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('login-form').classList.remove('active');
      document.getElementById('register-form').classList.add('active');
      document.getElementById('login-error').textContent = '';
    });
  }

  // Show login form
  const showLoginLink = document.getElementById('show-login');
  if (showLoginLink) {
    showLoginLink.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('register-form').classList.remove('active');
      document.getElementById('login-form').classList.add('active');
      document.getElementById('register-error').textContent = '';
    });
  }

  // Avatar selectors
  document.querySelectorAll('.avatar-selector .avatar-option').forEach(option => {
    option.addEventListener('click', function () {
      this.parentElement.querySelectorAll('.avatar-option').forEach(opt => {
        opt.classList.remove('selected');
      });
      this.classList.add('selected');
    });
  });
}


// ============================================
// CONFIGURACIÓN DE API - AgroLingo
// ============================================

// INSTRUCCIONES:
// 1. Reemplaza 'TU_API_KEY_AQUI' con tu API key real
// 2. Elige qué proveedor usar (OpenAI o Google Gemini)
// 3. Guarda este archivo

const API_CONFIG = {
    // ===== OPCIÓN 1: DeepSeek (OpenRouter) =====
    provider: 'deepseek', // Cambiar a 'gemini' para usar Google Gemini

    deepseek: {
        apiKey: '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', // ← PONER TU API KEY DE OPENAI AQUÍ
        model: 'deepseek/deepseek-chat', // Modelos: gpt-3.5-turbo, gpt-4, gpt-4-turbo
        endpoint: 'https://openrouter.ai/api/v1/chat/completions'
    },

    // ===== OPCIÓN 2: Google Gemini =====
    gemini: {
        apiKey: 'TU_API_KEY_AQUI', // ← PONER TU API KEY DE GEMINI AQUÍ
        model: 'gemini-pro', // Modelo de Gemini
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent'
    },

    // Configuración de generación
    generation: {
        temperature: 0.7, // Creatividad (0.0 - 1.0)
        maxTokens: 2000, // Máximo de tokens por respuesta (aumentado para módulos completos)
        language: 'es' // Idioma de las respuestas
    }
};

// ============================================
// CÓMO OBTENER TU API KEY
// ============================================

/*
OPENAI:
1. Ve a: https://platform.openai.com/api-keys
2. Crea una cuenta o inicia sesión
3. Haz clic en "Create new secret key"
4. Copia la key y pégala arriba en openai.apiKey
5. Formato: sk-...

GOOGLE GEMINI:
1. Ve a: https://makersuite.google.com/app/apikey
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Create API Key"
4. Copia la key y pégala arriba en gemini.apiKey
5. Formato: AIza...

IMPORTANTE:
- NO compartas tu API key con nadie
- NO subas este archivo a GitHub o repositorios públicos
- Agrega "config.js" a tu .gitignore
*/

// ============================================
// NO MODIFICAR DEBAJO DE ESTA LÍNEA
// ============================================

// Validar configuración
function validateConfig() {
    const config = API_CONFIG[API_CONFIG.provider];

    if (!config) {
        throw new Error(`Proveedor no válido: ${API_CONFIG.provider}`);
    }

    if (!config.apiKey || config.apiKey === 'TU_API_KEY_AQUI') {
        throw new Error(`Por favor configura tu API key en config.js para ${API_CONFIG.provider}`);
    }

    return true;
}

// Exportar configuración
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API_CONFIG, validateConfig };
}

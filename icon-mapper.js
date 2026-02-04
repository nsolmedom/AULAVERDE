/**
 * AulaVerde Icon Mapper
 * Sistema de mapeo inteligente de iconos basado en temas
 */

const IconMapper = {
    // Mapeo de palabras clave a iconos
    themeKeywords: {
        // Tecnología y Programación
        'programacion': ['code', 'laptop', 'database', 'lightbulb'],
        'python': ['code', 'laptop', 'flask', 'chart'],
        'javascript': ['code', 'laptop', 'lightbulb', 'star'],
        'web': ['code', 'laptop', 'search', 'star'],
        'software': ['code', 'laptop', 'lightbulb', 'chart'],
        'tecnologia': ['laptop', 'lightbulb', 'star', 'chart'],
        'computacion': ['laptop', 'code', 'database', 'chart'],
        'datos': ['database', 'chart', 'search', 'lightbulb'],
        'base de datos': ['database', 'chart', 'code', 'search'],

        // Ciencias
        'quimica': ['flask', 'drop', 'shield', 'chart'],
        'fisica': ['lightning', 'chart', 'lightbulb', 'star'],
        'biologia': ['plant', 'seed', 'bug', 'water'],
        'ciencia': ['flask', 'chart', 'lightbulb', 'search'],
        'laboratorio': ['flask', 'shield', 'drop', 'chart'],

        // Matemáticas
        'matematicas': ['chart', 'star', 'lightbulb', 'trophy'],
        'algebra': ['chart', 'lightbulb', 'star', 'book'],
        'geometria': ['chart', 'star', 'lightbulb', 'book'],
        'calculo': ['chart', 'lightbulb', 'book', 'star'],
        'estadistica': ['chart', 'search', 'lightbulb', 'book'],

        // Idiomas
        'ingles': ['book', 'star', 'lightbulb', 'trophy'],
        'español': ['book', 'star', 'lightbulb', 'trophy'],
        'idioma': ['book', 'star', 'lightbulb', 'search'],
        'lenguaje': ['book', 'star', 'lightbulb', 'search'],

        // Historia y Humanidades
        'historia': ['book', 'clock', 'star', 'trophy'],
        'geografia': ['search', 'book', 'star', 'chart'],
        'filosofia': ['book', 'lightbulb', 'star', 'search'],
        'literatura': ['book', 'star', 'lightbulb', 'heart'],

        // Agronomía (tema principal de AulaVerde)
        'suelo': ['soil', 'drop', 'plant', 'seed'],
        'cultivo': ['plant', 'seed', 'water', 'harvest'],
        'riego': ['water', 'drop', 'plant', 'clock'],
        'semilla': ['seed', 'plant', 'soil', 'water'],
        'planta': ['plant', 'seed', 'water', 'harvest'],
        'cosecha': ['harvest', 'plant', 'box', 'trophy'],
        'fertilizante': ['drop', 'soil', 'plant', 'flask'],
        'plaga': ['bug', 'shield', 'plant', 'search'],
        'agricultura': ['plant', 'seed', 'soil', 'harvest'],
        'agronomia': ['plant', 'soil', 'water', 'seed'],

        // Negocios y Economía
        'negocio': ['chart', 'trophy', 'star', 'lightbulb'],
        'economia': ['chart', 'search', 'book', 'star'],
        'finanzas': ['chart', 'star', 'trophy', 'book'],
        'marketing': ['search', 'star', 'lightbulb', 'chart'],

        // Salud y Medicina
        'salud': ['heart', 'shield', 'star', 'book'],
        'medicina': ['flask', 'heart', 'shield', 'book'],
        'nutricion': ['plant', 'heart', 'star', 'book'],

        // Arte y Diseño
        'arte': ['star', 'heart', 'lightbulb', 'trophy'],
        'diseño': ['star', 'lightbulb', 'search', 'trophy'],
        'musica': ['star', 'heart', 'trophy', 'book'],

        // Deportes y Fitness
        'deporte': ['trophy', 'fire', 'star', 'heart'],
        'fitness': ['fire', 'trophy', 'heart', 'star'],
        'ejercicio': ['fire', 'trophy', 'heart', 'star']
    },

    // Iconos por defecto si no hay coincidencia
    defaultIcons: ['book', 'star', 'lightbulb', 'trophy'],

    /**
     * Obtiene iconos apropiados basados en el tema del curso
     * @param {string} topic - Tema del curso
     * @param {number} lessonNumber - Número de la lección (1-indexed)
     * @returns {string} - Nombre del icono
     */
    getTopicBasedIcon(topic, lessonNumber = 1) {
        if (!topic) {
            return this.defaultIcons[(lessonNumber - 1) % this.defaultIcons.length];
        }

        // Normalizar el tema (lowercase, sin acentos)
        const normalizedTopic = this.normalizeText(topic);

        // Buscar coincidencias en las palabras clave
        let matchedIcons = null;

        for (const [keyword, icons] of Object.entries(this.themeKeywords)) {
            if (normalizedTopic.includes(keyword)) {
                matchedIcons = icons;
                break;
            }
        }

        // Si no hay coincidencia, usar iconos por defecto
        const iconSet = matchedIcons || this.defaultIcons;

        // Retornar el icono correspondiente al número de lección
        return iconSet[(lessonNumber - 1) % iconSet.length];
    },

    /**
     * Normaliza texto para comparación (lowercase, sin acentos)
     * @param {string} text - Texto a normalizar
     * @returns {string} - Texto normalizado
     */
    normalizeText(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, ''); // Remover acentos
    },

    /**
     * Obtiene todos los iconos para un tema específico
     * @param {string} topic - Tema del curso
     * @returns {Array<string>} - Array de nombres de iconos
     */
    getIconsForTopic(topic) {
        if (!topic) {
            return this.defaultIcons;
        }

        const normalizedTopic = this.normalizeText(topic);

        for (const [keyword, icons] of Object.entries(this.themeKeywords)) {
            if (normalizedTopic.includes(keyword)) {
                return icons;
            }
        }

        return this.defaultIcons;
    }
};

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.IconMapper = IconMapper;
}

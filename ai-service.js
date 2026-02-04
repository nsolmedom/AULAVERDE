// ============================================
// AI SERVICE - AgroLingo
// Servicio para generar contenido con IA
// ============================================

class AIService {
    constructor() {
        this.config = null;
        this.isConfigured = false;
    }

    // Inicializar servicio
    async initialize() {
        try {
            if (typeof API_CONFIG === 'undefined') {
                throw new Error('config.js no está cargado');
            }

            this.config = API_CONFIG;
            validateConfig();
            this.isConfigured = true;
            console.log('✅ AI Service inicializado con', this.config.provider);
            return true;
        } catch (error) {
            console.error('❌ Error al inicializar AI Service:', error.message);
            this.isConfigured = false;
            return false;
        }
    }

    // Generar módulo completo con IA
    async generateModule(topic, moduleNumber = 1, previousModules = []) {
        if (!this.isConfigured) {
            throw new Error('AI Service no está configurado. Revisa config.js');
        }

        // Siempre generar 4 niveles por módulo
        const numLevels = 4;
        const prompt = this.createModulePrompt(topic, numLevels, moduleNumber, previousModules);

        try {
            let response;

            if (this.config.provider === 'openai' || this.config.provider === 'deepseek') {
                response = await this.callOpenAI(prompt);
            } else if (this.config.provider === 'gemini') {
                response = await this.callGemini(prompt);
            }

            return this.parseModuleResponse(response, topic, numLevels, moduleNumber);
        } catch (error) {
            console.error('Error generando módulo:', error);
            throw error;
        }
    }

    // Crear prompt para generar módulo
    createModulePrompt(topic, numLevels, moduleNumber, previousModules) {
        // Construir contexto de módulos anteriores (solo info esencial)
        let contextText = '';
        if (moduleNumber > 1 && previousModules.length > 0) {
            const previousSummary = previousModules.map((mod, idx) => {
                const levelTitles = mod.levels ? mod.levels.map(l => l.title).join(', ') : 'Niveles básicos';
                return `- Módulo ${idx + 1}: ${levelTitles}`;
            }).join('\n');

            contextText = `\n\nCONTEXTO IMPORTANTE:
Este es el MÓDULO ${moduleNumber} de un curso progresivo sobre "${topic}".

Temas cubiertos en módulos anteriores:
${previousSummary}

IMPORTANTE: 
- NO repitas estos temas
- Aumenta la complejidad respecto a los módulos anteriores
- Asume que el estudiante ya conoce esos conceptos
- Construye sobre el conocimiento previo`;
        }

        const difficultyLevel = moduleNumber === 1 ? 'básico/introductorio' :
            moduleNumber === 2 ? 'intermedio' :
                moduleNumber === 3 ? 'avanzado' : 'experto';

        return `Eres un experto educador y creador de contenido didáctico. Genera un módulo educativo completo sobre "${topic}" con ${numLevels} niveles/lecciones.
${contextText}

NIVEL DE DIFICULTAD: ${difficultyLevel} (Módulo ${moduleNumber})

FORMATO DE RESPUESTA (JSON):
{
  "module": {
    "title": "${topic} - Módulo ${moduleNumber}",
    "description": "Descripción breve del módulo",
    "moduleNumber": ${moduleNumber},
    "levels": [
      {
        "number": 1,
        "title": "Título del nivel",
        "questions": [
          {
            "type": "multiple-choice",
            "question": "Pregunta aquí",
            "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
            "correct": 0,
            "explanation": "Explicación de la respuesta"
          },
          {
            "type": "true-false",
            "question": "Pregunta verdadero/falso",
            "correct": true,
            "explanation": "Explicación"
          },
          {
            "type": "fill-blank",
            "question": "El concepto principal es _____.",
            "answer": "respuesta",
            "alternatives": ["alternativa1", "alternativa2"],
            "explanation": "Explicación"
          }
        ]
      }
    ]
  }
}

REQUISITOS:
- Cada nivel debe tener exactamente 5 preguntas
- Mezcla los tipos de preguntas (2 multiple-choice, 2 true-false, 1 fill-blank)
- Las preguntas deben ser progresivas (más difíciles en niveles superiores)
- Todo en español
- Contenido educativo real y preciso sobre el tema "${topic}"
- Las explicaciones deben ser CONCISAS (máximo 2 oraciones, evita usar comillas)
- Adapta el contenido al nivel de complejidad ${difficultyLevel}
${moduleNumber > 1 ? '- Asegúrate de NO repetir contenido de módulos anteriores y avanzar en profundidad' : ''}

IMPORTANTE: Responde SOLO con JSON válido, sin texto adicional. NO uses comillas dobles dentro de los textos, usa comillas simples si es necesario.`;
    }

    // Llamar a OpenAI API (compatible con DeepSeek/OpenRouter)
    async callOpenAI(prompt) {
        // Obtener configuración dinámicamente según el proveedor actual (openai o deepseek)
        const config = this.config[this.config.provider];

        const requestBody = {
            model: config.model,
            messages: [
                {
                    role: 'system',
                    content: 'Eres un experto educador y creador de contenido didáctico. Generas contenido educativo de alta calidad en español sobre cualquier tema. SIEMPRE responde ÚNICAMENTE con JSON válido, sin texto adicional antes o después.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: this.config.generation.temperature,
            max_tokens: this.config.generation.maxTokens
        };

        // Solo agregar response_format si NO es DeepSeek/OpenRouter
        if (this.config.provider === 'openai') {
            requestBody.response_format = { type: 'json_object' };
        }

        console.log('📤 Enviando request a:', config.endpoint);
        console.log('📤 Modelo:', config.model);

        const response = await fetch(config.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error de API:', errorText);
            try {
                const errorJson = JSON.parse(errorText);
                throw new Error(`API Error: ${errorJson.error?.message || errorText}`);
            } catch {
                throw new Error(`API Error (${response.status}): ${errorText}`);
            }
        }

        const data = await response.json();
        console.log('📥 Respuesta completa de API:', data);

        const content = data.choices[0].message.content;
        console.log('📥 Contenido del mensaje:', content);

        return content;
    }

    // Llamar a Google Gemini API
    async callGemini(prompt) {
        const config = this.config.gemini;
        const url = `${config.endpoint}?key=${config.apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: this.config.generation.temperature,
                    maxOutputTokens: this.config.generation.maxTokens
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`Gemini API Error: ${error.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    // Intentar reparar JSON inválido
    repairJSON(jsonString) {
        let repaired = jsonString;

        // 1. Eliminar comas finales antes de ] o }
        repaired = repaired.replace(/,(\s*[}\]])/g, '$1');

        // 2. Arreglar comillas dobles dentro de strings (común en explicaciones)
        // Esto es complicado, pero intentamos escapar comillas que estén dentro de valores

        // 3. Remover caracteres de control inválidos
        repaired = repaired.replace(/[\x00-\x1F\x7F]/g, '');

        return repaired;
    }

    // Parsear respuesta de IA
    parseModuleResponse(response, topic, numLevels, moduleNumber = 1) {
        try {
            console.log('📝 Respuesta cruda de IA (tipo:', typeof response, ')');
            console.log('📝 Contenido:', response);

            // Intentar extraer JSON de la respuesta
            let jsonString = response.trim();

            // Limpiar bloques de código markdown
            jsonString = jsonString.replace(/```json\s*/g, '').replace(/```\s*/g, '');

            // Buscar el primer '{' y el último '}'
            const firstBrace = jsonString.indexOf('{');
            const lastBrace = jsonString.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                jsonString = jsonString.substring(firstBrace, lastBrace + 1);
                console.log('✂️ JSON extraído:', jsonString.substring(0, 200) + '...');
            } else {
                console.warn('⚠️ No se encontraron llaves JSON en la respuesta');
            }

            console.log('🔄 Intentando parsear JSON...');
            let data;

            try {
                data = JSON.parse(jsonString);
                console.log('✅ JSON parseado correctamente al primer intento');
            } catch (parseError) {
                console.warn('⚠️ Error en primer intento de parseo:', parseError.message);
                console.log('🔧 Intentando reparar JSON...');

                const repairedJSON = this.repairJSON(jsonString);
                console.log('🔧 JSON reparado, intentando parsear de nuevo...');

                try {
                    data = JSON.parse(repairedJSON);
                    console.log('✅ JSON parseado correctamente después de reparación');
                } catch (secondError) {
                    console.error('❌ Fallo incluso después de intentar reparar');
                    console.log('📄 JSON original (primeros 500 chars):', jsonString.substring(0, 500));
                    console.log('📄 JSON reparado (primeros 500 chars):', repairedJSON.substring(0, 500));
                    throw secondError;
                }
            }

            console.log('✅ Data parseada:', data);

            // Validar estructura
            if (!data.module) {
                console.error('❌ Falta la propiedad "module" en la respuesta');
                throw new Error('Formato de respuesta inválido: falta "module"');
            }

            if (!data.module.levels || !Array.isArray(data.module.levels)) {
                console.error('❌ Falta o es inválida la propiedad "levels"');
                throw new Error('Formato de respuesta inválido: falta "levels" o no es un array');
            }

            if (data.module.levels.length === 0) {
                console.error('❌ El array de levels está vacío');
                throw new Error('La IA no generó ningún nivel');
            }

            const result = {
                title: data.module.title || `${topic} - Módulo ${moduleNumber}`,
                description: data.module.description || `Módulo sobre ${topic}`,
                moduleNumber: data.module.moduleNumber || moduleNumber,
                levels: data.module.levels.map((level, index) => ({
                    number: index + 1,
                    title: level.title || `Nivel ${index + 1}: ${topic}`,
                    questions: level.questions || []
                }))
            };

            console.log('✅ Módulo procesado correctamente:', result.title, `(${result.levels.length} niveles)`);
            return result;

        } catch (error) {
            console.error('❌ Error parseando respuesta:', error.message);
            console.error('❌ Stack:', error.stack);
            console.log('📄 Respuesta recibida completa:', response);
            console.log('📄 Tipo de respuesta:', typeof response);
            console.log('📄 Longitud:', response?.length);

            throw new Error(`No se pudo procesar la respuesta de la IA: ${error.message}. Revisa la consola para más detalles.`);
        }
    }
}

// Crear instancia global
const aiService = new AIService();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => aiService.initialize());
} else {
    aiService.initialize();
}

import { GoogleGenAI, Type } from '@google/genai';
import { CvData, GenerateCvRequest, GenerateCvResponse } from '../types/cv';

// Modelo de Gemini fácilmente configurable desde esta constante
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const cvResponseSchema = {
  type: Type.OBJECT,
  properties: {
    fullName: {
      type: Type.STRING,
      description: 'Nombre completo del candidato.',
    },
    headline: {
      type: Type.STRING,
      description: 'Titular profesional breve y optimizado para ATS (ej. Senior Product Manager).',
    },
    contactItems: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Elementos de contacto limpios (ciudad/país, correo electrónico, teléfono, LinkedIn o portafolio). Máximo 4-5 elementos.',
    },
    summary: {
      type: Type.STRING,
      description:
        'Perfil profesional de 3 a 4 líneas redactado en tercera persona o estilo ejecutivo sin pronombres personales, rico en palabras clave ATS.',
    },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING, description: 'Cargo desempeñado.' },
          company: { type: Type.STRING, description: 'Nombre de la empresa.' },
          location: { type: Type.STRING, description: 'Ciudad o modalidad (ej. Madrid · Remoto).' },
          period: { type: Type.STRING, description: 'Rango de fechas (ej. Ene 2022 – Actualidad).' },
          achievements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Logros y responsabilidades clave iniciando con verbos de acción fuertes e incluyendo métricas cuando existan o sean inferibles sin inventar datos falsos.',
          },
        },
        required: ['role', 'company', 'location', 'period', 'achievements'],
      },
      description: 'Historial laboral en orden cronológico inverso.',
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING, description: 'Título o certificación académica.' },
          institution: { type: Type.STRING, description: 'Universidad o institución.' },
          period: { type: Type.STRING, description: 'Año o rango de años.' },
          details: {
            type: Type.STRING,
            description: 'Especialidad, mención o detalle relevante breve (puede ser cadena vacía).',
          },
        },
        required: ['degree', 'institution', 'period', 'details'],
      },
      description: 'Formación académica y certificaciones relevantes.',
    },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: 'Categoría clara para ATS (ej. Competencias clave, Tecnologías, Idiomas).',
          },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Lista de habilidades concretas separables.',
          },
        },
        required: ['category', 'items'],
      },
      description: 'Habilidades agrupadas por categoría para lectura rápida de sistemas ATS y reclutadores.',
    },
    interviewTip: {
      type: Type.STRING,
      description:
        'Consejo breve, práctico y accionable de entrevista (máximo 2-3 frases) adaptado específicamente al perfil y objetivo del candidato.',
    },
  },
  required: [
    'fullName',
    'headline',
    'contactItems',
    'summary',
    'experience',
    'education',
    'skills',
    'interviewTip',
  ],
};

const SYSTEM_INSTRUCTION = `Eres un especialista sénior en reclutamiento técnico y optimización de currículums para sistemas ATS (Applicant Tracking Systems).
Tu tarea es estructurar y redactar currículums impecables, honestos, claros y orientados a resultados.

Reglas estrictas:
1. Idioma: Redacta todo el currículum en el mismo idioma en que el usuario haya escrito su información principal (español por defecto si hay duda o mezcla).
2. Veracidad: Nunca inventes empresas, títulos universitarios, fechas o métricas falsas que contradigan los datos recibidos. Puedes mejorar la redacción profesional, utilizar verbos de acción de alto impacto y destacar las palabras clave ATS reales presentes en la experiencia del candidato y en la oferta.
3. Formato ATS:
   - Usa encabezados y terminología estándar del sector.
   - Redacta un Perfil Profesional conciso (3-4 líneas) alineado al puesto objetivo.
   - En Experiencia, prioriza viñetas de impacto (Acción + Contexto + Resultado) en orden cronológico inverso.
   - En Habilidades, agrupa por categorías claras (por ejemplo: Competencias principales, Herramientas y tecnologías, Idiomas).
   - Si falta algún dato de contacto menor (como teléfono o LinkedIn) en las notas sueltas, no inventes valores ficticios; incluye solo los datos proporcionados o marcadores claros editables como "[Tu correo@ejemplo.com]" únicamente si no hay ningún dato de contacto.`;

function getGeminiApiKey(): string {
  const viteKey = import.meta.env.VITE_GEMINI_API_KEY;
  const processKey = typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : undefined;
  const apiKey = (viteKey || processKey || '').trim();

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Falta configurar la clave de API de Gemini (VITE_GEMINI_API_KEY o GEMINI_API_KEY) en las variables de entorno.'
    );
  }
  return apiKey;
}

function buildPrompt(request: GenerateCvRequest): string {
  if (request.mode === 'scratch') {
    const cleanNotes = (request.rawNotes ?? '').trim();
    if (cleanNotes.length < 15) {
      throw new Error('Escribe al menos tus datos básicos, experiencia o estudios para generar el CV.');
    }
    return `Crea un currículum profesional completo y optimizado para sistemas ATS a partir de los siguientes datos sueltos, experiencia y estudios del candidato:\n\n---\n${cleanNotes}\n---`;
  }

  const cleanCv = (request.currentCv ?? '').trim();
  const cleanOffer = (request.jobOffer ?? '').trim();
  if (cleanCv.length < 15) {
    throw new Error('Pega tu currículum actual para poder adaptarlo.');
  }
  if (cleanOffer.length < 15) {
    throw new Error('Pega la descripción de la oferta de empleo objetivo.');
  }
  return `Adapta y optimiza el siguiente currículum actual para maximizar su compatibilidad ATS con la oferta de empleo objetivo. Integra de forma natural las palabras clave, competencias y prioridades de la oferta sin inventar experiencia inexistente.\n\nCV ACTUAL DEL CANDIDATO:\n---\n${cleanCv}\n---\n\nOFERTA DE EMPLEO OBJETIVO:\n---\n${cleanOffer}\n---`;
}

export async function generateCvWithGemini(
  request: GenerateCvRequest
): Promise<GenerateCvResponse> {
  const prompt = buildPrompt(request);
  const apiKey = getGeminiApiKey();
  const ai = new GoogleGenAI({ apiKey });

  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: cvResponseSchema,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('El servicio de IA devolvió una respuesta vacía. Inténtalo de nuevo.');
      }

      const parsed = JSON.parse(rawText) as CvData & { interviewTip?: string };
      const { interviewTip, ...cv } = parsed;

      return {
        cv,
        interviewTip:
          typeof interviewTip === 'string' && interviewTip.trim().length > 0
            ? interviewTip.trim()
            : 'Prepara dos ejemplos concretos con métricas medibles de tus proyectos recientes para destacar en la entrevista.',
      };
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : undefined;
      const isTransient = status === 503 || status === 429 || status === 500;
      if (!isTransient || attempt === 3) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    }
  }

  const rawMessage = lastError instanceof Error ? lastError.message : '';
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('400')) {
    throw new Error('La clave de API de Gemini configurada no es válida. Verifica tu configuración.');
  }
  if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    throw new Error('Se alcanzó temporalmente el límite de uso de la API de Gemini. Intenta de nuevo en unos segundos.');
  }
  throw new Error(rawMessage || 'No se pudo generar el currículum con Gemini.');
}

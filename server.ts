import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Modelo de Gemini fácilmente configurable desde esta constante
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Falta configurar GEMINI_API_KEY en el entorno del servidor. Añádela en el panel de secretos.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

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

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  maxAttempts = 3
) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: cvResponseSchema,
        },
      });
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : undefined;
      const isTransient = status === 503 || status === 429 || status === 500;
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: GEMINI_MODEL });
  });

  app.post('/api/cv/generate', async (req: Request, res: Response) => {
    try {
      const { mode, rawNotes, currentCv, jobOffer } = req.body ?? {};

      if (mode !== 'scratch' && mode !== 'tailor') {
        res.status(400).json({ error: 'Modo de generación inválido.' });
        return;
      }

      let prompt = '';
      if (mode === 'scratch') {
        const cleanNotes = typeof rawNotes === 'string' ? rawNotes.trim() : '';
        if (!cleanNotes || cleanNotes.length < 15) {
          res.status(400).json({
            error: 'Escribe al menos tus datos básicos, experiencia o estudios para generar el CV.',
          });
          return;
        }
        prompt = `Crea un currículum profesional completo y optimizado para sistemas ATS a partir de los siguientes datos sueltos, experiencia y estudios del candidato:\n\n---\n${cleanNotes}\n---`;
      } else {
        const cleanCv = typeof currentCv === 'string' ? currentCv.trim() : '';
        const cleanOffer = typeof jobOffer === 'string' ? jobOffer.trim() : '';
        if (!cleanCv || cleanCv.length < 15) {
          res.status(400).json({
            error: 'Pega tu currículum actual para poder adaptarlo.',
          });
          return;
        }
        if (!cleanOffer || cleanOffer.length < 15) {
          res.status(400).json({
            error: 'Pega la descripción de la oferta de empleo objetivo.',
          });
          return;
        }
        prompt = `Adapta y optimiza el siguiente currículum actual para maximizar su compatibilidad ATS con la oferta de empleo objetivo. Integra de forma natural las palabras clave, competencias y prioridades de la oferta sin inventar experiencia inexistente.\n\nCV ACTUAL DEL CANDIDATO:\n---\n${cleanCv}\n---\n\nOFERTA DE EMPLEO OBJETIVO:\n---\n${cleanOffer}\n---`;
      }

      const ai = getAiClient();
      const response = await generateWithRetry(ai, prompt);

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El servicio de IA devolvió una respuesta vacía. Inténtalo de nuevo.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      const { interviewTip, ...cv } = parsed;
      res.json({
        cv,
        interviewTip:
          typeof interviewTip === 'string' && interviewTip.trim().length > 0
            ? interviewTip.trim()
            : 'Prepara dos ejemplos concretos con métricas de impacto sobre tus logros más recientes para responder preguntas de comportamiento.',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'No se pudo generar el currículum en este momento.';
      console.error('Error generating CV:', err);
      const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CV Studio IA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

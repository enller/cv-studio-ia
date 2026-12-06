import { CvData } from '../types/cv';

export const DEFAULT_CV: CvData = {
  fullName: 'Lucía Fernández Morales',
  headline: 'Product Manager Digital · Productos SaaS B2B',
  contactItems: [
    'Madrid, España',
    'lucia.fernandez@ejemplo.com',
    '+34 612 345 678',
    'linkedin.com/in/luciafernandez',
  ],
  summary:
    'Product Manager con más de 6 años de experiencia liderando productos digitales B2B en entornos ágiles. Especializada en descubrimiento de producto, priorización basada en métricas, optimización de conversión y coordinación multidisciplinar entre ingeniería, diseño y negocio para acelerar el crecimiento recurrente.',
  experience: [
    {
      role: 'Senior Product Manager',
      company: 'NubeFlow Software',
      location: 'Madrid · Híbrido',
      period: 'Mar 2023 – Actualidad',
      achievements: [
        'Lideré el rediseño del flujo de onboarding para cuentas empresariales, reduciendo el tiempo de activación en un 38% durante los dos primeros trimestres.',
        'Definí la hoja de ruta de integraciones API junto a 2 equipos de ingeniería (14 personas), incrementando la retención neta de ingresos al 114%.',
        'Implementé un marco continuo de entrevistas con clientes y análisis de embudos en Mixpanel que elevó la adopción de funcionalidades clave en un 27%.',
      ],
    },
    {
      role: 'Product Owner',
      company: 'MetricPulse Analytics',
      location: 'Barcelona',
      period: 'Jun 2020 – Feb 2023',
      achievements: [
        'Gestioné el backlog de la plataforma de analítica en tiempo real, entregando 18 lanzamientos trimestrales sin desviaciones críticas de alcance.',
        'Colaboré con Ventas y Customer Success para lanzar un módulo de reportes automatizados utilizado por más de 420 empresas cliente.',
        'Estandaricé criterios de aceptación y pruebas de usabilidad previas al desarrollo, disminuyendo los retrabajos de sprint en un 22%.',
      ],
    },
  ],
  education: [
    {
      degree: 'Máster en Dirección de Productos Digitales',
      institution: 'IEBS Business School',
      period: '2019 – 2020',
      details: 'Especialización en Product Discovery, Analítica y Metodologías Ágiles.',
    },
    {
      degree: 'Grado en Ingeniería Informática',
      institution: 'Universidad Politécnica de Madrid',
      period: '2014 – 2018',
      details: '',
    },
  ],
  skills: [
    {
      category: 'Gestión de Producto',
      items: [
        'Product Strategy',
        'Roadmap Prioritization',
        'Product Discovery',
        'OKRs',
        'Scrum / Kanban',
        'A/B Testing',
      ],
    },
    {
      category: 'Herramientas y Datos',
      items: ['Jira', 'Linear', 'Figma', 'Mixpanel', 'Amplitude', 'SQL básico'],
    },
    {
      category: 'Idiomas',
      items: ['Español (Nativo)', 'Inglés (C1 Avanzado)'],
    },
  ],
};

export const SAMPLE_SCRATCH_NOTES = `Me llamo Carlos Navarro Ruiz, vivo en Valencia y mi correo es carlos.navarro@correo.es, tel 644 981 203, linkedin.com/in/carlosnavarro-dev.
Busco puesto como Desarrollador Full Stack Senior.
Llevo 5 años trabajando en desarrollo web con React, TypeScript y Node.js.
Último trabajo: TechBridge Solutions (2022 - hoy) en Valencia remoto. Hice la migración de una app legacy en jQuery a React + TypeScript, bajando errores en producción un 40% y mejorando la velocidad de carga. También diseñé endpoints REST con Node y PostgreSQL y mentoricé a 3 juniors.
Antes estuve en Agencia Impulso Digital (2019 - 2022) haciendo tiendas ecommerce y paneles internos con JavaScript, Express, Tailwind y Docker.
Estudié Ingeniería del Software en la Universitat Politècnica de València (2015-2019). Tengo certificación AWS Cloud Practitioner (2023).
Habilidades: React, TypeScript, Next.js, Node.js, Express, PostgreSQL, Docker, Git, CI/CD, inglés B2, español nativo.`;

export const SAMPLE_CURRENT_CV = `Elena Gómez Díaz
Valencia · elena.gomez@correo.es · 655 112 334

Resumen:
Especialista en marketing digital con 4 años de experiencia gestionando campañas de redes sociales, email marketing y redacción de contenidos para marcas de consumo.

Experiencia:
- Marketing Specialist en RetailPlus (2021 - Actualidad): Gestión de campañas en Meta Ads y Google Ads con presupuesto mensual de 8.000 €. Redacción de newsletters semanales en HubSpot. Coordinación de calendario editorial y colaboración con diseño gráfico.
- Asistente de Marketing en Estudio Brisa (2019 - 2021): Apoyo en SEO on-page, publicación en WordPress, informes mensuales en Google Analytics y gestión de comunidad.

Educación:
Grado en Publicidad y Relaciones Públicas — Universidad de Alicante (2015 - 2019).

Habilidades:
Meta Ads, Google Ads, HubSpot, Google Analytics, WordPress, Copywriting, Canva, Inglés B2.`;

export const SAMPLE_JOB_OFFER = `Growth Marketing Manager (B2B SaaS) — Remoto (España)

Buscamos un/a Growth Marketing Manager para liderar nuestra estrategia de adquisición y retención en un SaaS B2B en fase de expansión.

Responsabilidades principales:
- Diseñar y ejecutar experimentos de crecimiento (CRO, A/B testing) a lo largo de todo el funnel de adquisición.
- Gestionar campañas de Paid Acquisition (Google Ads, LinkedIn Ads) optimizando CAC y LTV.
- Construir flujos de automatización y lead nurturing en HubSpot para acelerar la conversión de MQL a SQL.
- Analizar métricas clave de rendimiento mediante GA4, Looker Studio y atribución multicanal.

Requisitos:
- Más de 3 años de experiencia en marketing digital orientados a performance y generación de demanda.
- Dominio práctico de HubSpot, Google Ads, GA4 y análisis de embudos de conversión.
- Mentalidad analítica, orientación a datos y nivel fluido de inglés (B2/C1).`;

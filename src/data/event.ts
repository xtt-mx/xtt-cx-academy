// Contenido editable de la landing. Cambia aquí y se actualiza toda la página.

export const event = {
  name: 'XTT CX Academy',
  year: '2027',
  // Se muestran como tres líneas en el hero
  taglines: [
    'Conoce nuestro ecosistema.',
    'Diseña soluciones.',
    'Genera nuevas oportunidades de negocio.',
  ],
  intro: {
    lead: 'En XTT queremos que nuestros partners conozcan a profundidad nuestro ecosistema de soluciones enfocadas en Customer Experience (CX), comprendan cómo interactúan entre sí y descubran todo su potencial para desarrollar proyectos de mayor valor para sus clientes.',
    body: [
      'Te invitamos a participar en 3 sesiones de capacitación comercial, diseñadas para conocer las funcionalidades, alcances, integraciones y modelos de cotización de nuestras soluciones.',
      'El objetivo es brindarte las herramientas y el conocimiento necesarios para identificar oportunidades, estructurar proyectos y cotizar soluciones de manera individual o en conjunto.',
    ],
  },
  programTitle: 'Conoce nuestro programa',
  duration: '1 h 30 min por sesión',
  format: 'En línea',
  // Cuando se confirme, escribe p. ej. '10:00 a.m. (hora CDMX)'. Vacío = "Por confirmar".
  time: '',
  closing: {
    title: '¡Conviértete en un experto en nuestro ecosistema CX!',
    text: 'Conoce nuestras soluciones, entiende cómo se complementan y adquiere las herramientas para desarrollar propuestas comerciales más completas, competitivas y adaptadas a las necesidades de cada cliente.',
    slogan: ['Tres sesiones.', 'Un ecosistema de soluciones.', 'Nuevas oportunidades de negocio.'],
  },
  cta: 'Regístrate aquí',

  // URL del Web App de Google Apps Script (ver README). Vacío = envío simulado en desarrollo.
  registrationEndpoint:
    'https://script.google.com/macros/s/AKfycbyr0OFvx9_oTMthBOq3wgXwzY1r032og6rmmIXfT5C-wEqLiU7oniUP7wsF_GMHtxQ9pA/exec',
} as const;

export type Brand = 'five9' | 'heynow' | 'khomp';

export interface Session {
  id: string;
  day: number; // día de enero de 2027
  weekday: string;
  title: string;
  category: string;
  description: string;
  topics: string[];
  brands: Brand[];
}

export const sessions: Session[] = [
  {
    id: 's1',
    day: 6,
    weekday: 'Miércoles',
    title: 'Five9',
    category: 'Contact Center Cloud',
    description:
      'Conoce a detalle las capacidades de Five9 y sus posibilidades dentro de una arquitectura integral de CX.',
    topics: [
      'Funcionalidades y alcances de la solución.',
      'Arquitectura e integraciones.',
      'Modelos comerciales y esquemas de cotización.',
      'Oportunidades de negocio y diseño de soluciones.',
    ],
    brands: ['five9'],
  },
  {
    id: 's2',
    day: 7,
    weekday: 'Jueves',
    title: 'Heynow + Khomp',
    category: 'Soluciones complementarias para CX',
    description:
      'Descubre las capacidades de Heynow y Khomp, cómo funcionan individualmente, sus alcances y oportunidades comerciales que brindan cada una de ellas.',
    topics: [
      'Funcionalidades y alcances de Heynow y Khomp.',
      'Arquitectura y componentes de cada solución.',
      'Integraciones.',
      'Casos de uso y aplicaciones comerciales.',
      'Modelos de cotización y componentes para estructurar propuestas.',
    ],
    brands: ['heynow', 'khomp'],
  },
  {
    id: 's3',
    day: 14,
    weekday: 'Jueves',
    title: 'Integración del ecosistema XTT',
    category: 'Arquitectura y dimensionamiento de soluciones CX',
    description:
      'Conoce cómo interactúan Five9, Heynow y Khomp dentro de una misma arquitectura de CX. Aprende a identificar las necesidades de cada proyecto, definir los componentes necesarios y dimensionar soluciones integrales o individuales.',
    topics: [
      'Arquitectura general del ecosistema XTT.',
      'Cómo se integran e interactúan Five9, Heynow y Khomp.',
      'Identificación de necesidades y requerimientos del cliente.',
      'Dimensionamiento de soluciones según el tipo y alcance del proyecto.',
      'Componentes, licenciamiento y criterios para elaborar cotizaciones.',
      'Ejemplos prácticos de proyectos con soluciones individuales y combinadas.',
      'Sesión abierta de preguntas y respuestas (Q&A).',
    ],
    brands: ['five9', 'heynow', 'khomp'],
  },
];

export const countries = [
  'México', 'Argentina', 'Bolivia', 'Chile', 'Colombia', 'Costa Rica', 'Ecuador', 'El Salvador',
  'España', 'Estados Unidos', 'Guatemala', 'Honduras', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú',
  'Puerto Rico', 'República Dominicana', 'Uruguay', 'Venezuela', 'Otro',
];

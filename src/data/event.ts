// Contenido editable de la landing. Cambia aquí y se actualiza toda la página.

export const event = {
  name: 'Heynow Partner Academy',
  year: '2027',
  tagline: '¡Prepárate para descubrir nuevas oportunidades de negocio con Heynow!',
  intro:
    'En XTT queremos impulsar el crecimiento de nuestros partners. Por eso, te invitamos a participar en 3 sesiones de capacitación comercial, donde conocerás las integraciones de Heynow con Five9 y Khomp, sus principales beneficios y las oportunidades que puedes desarrollar con tus clientes.',
  duration: '1 h 30 min por sesión',
  format: 'En línea',
  // Cuando se confirme, escribe p. ej. '10:00 a.m. (hora CDMX)'. Vacío = "Horario por confirmar".
  time: '',
  closing: 'Tres sesiones, nuevas herramientas y más oportunidades para hacer crecer tu negocio.',

  // URL del Web App de Google Apps Script (ver README). Vacío = envío simulado en desarrollo.
  registrationEndpoint: '',
} as const;

export type Partner = 'five9' | 'khomp';

export interface Session {
  id: string;
  day: number; // día de enero de 2027
  weekday: string;
  title: string;
  subtitle?: string;
  partner: Partner;
}

export const sessions: Session[] = [
  { id: 's1', day: 6, weekday: 'Miércoles', title: 'Integración Heynow + Five9', partner: 'five9' },
  { id: 's2', day: 7, weekday: 'Jueves', title: 'Integración Heynow + Khomp', partner: 'khomp' },
  {
    id: 's3',
    day: 14,
    weekday: 'Jueves',
    title: 'Heynow + Five9',
    subtitle: 'Profundización y sesión de preguntas y respuestas',
    partner: 'five9',
  },
];

export const countries = [
  'México', 'Argentina', 'Bolivia', 'Chile', 'Colombia', 'Costa Rica', 'Ecuador', 'El Salvador',
  'España', 'Estados Unidos', 'Guatemala', 'Honduras', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú',
  'Puerto Rico', 'República Dominicana', 'Uruguay', 'Venezuela', 'Otro',
];

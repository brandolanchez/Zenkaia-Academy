export type InviteRoleKey =
  | 'juez'
  | 'mesa'
  | 'organizador'
  | 'staff'
  | 'protocolo'
  | 'produccion'
  | 'animador'
  | 'medico';

export interface InviteRole {
  key: InviteRoleKey;
  label: string;
  badge: string;
  guestLabel: string;
  storyEyebrow: string;
  storyTitle: string;
  headline: string;
  message: string;
  storyQuote: string;
  waInviteNote: string;
  accent: string;
  accentSoft: string;
  accentRgb: string;
  badgeText: string;
}

export const INVITE_ROLES: Record<InviteRoleKey, InviteRole> = {
  juez: {
    key: 'juez',
    label: 'Juez',
    badge: 'Juez oficial',
    guestLabel: 'Designación oficial',
    storyEyebrow: 'PANEL OFICIAL DE JUECES  ·  3.ª EDICIÓN',
    storyTitle: 'JUEZ OFICIAL',
    headline: 'Designación oficial · Panel de jueces',
    message:
      'El nivel de una competencia se define en el criterio de su jurado. Te convocamos por tu rigor técnico y tu trayectoria en la disciplina.',
    storyQuote:
      'Miembro del panel oficial de jueces. Rigor técnico y criterio en cada evaluación.',
    waInviteNote:
      'te hacemos llegar tu designación oficial como miembro del panel de jueces',
    accent: '#e25a2a',
    accentSoft: 'rgba(226, 90, 42, 0.16)',
    accentRgb: '226, 90, 42',
    badgeText: '#140a05',
  },
  mesa: {
    key: 'mesa',
    label: 'Mesa técnica',
    badge: 'Mesa técnica',
    guestLabel: 'Designación oficial',
    storyEyebrow: 'JUEZ DE MESA TÉCNICA  ·  3.ª EDICIÓN',
    storyTitle: 'MESA TÉCNICA',
    headline: 'Designación oficial · Juez de mesa técnica',
    message:
      'La validez de los tiempos y el orden oficial de cada ronda descansan en el registro técnico. Te convocamos por tu precisión, enfoque y rigor en mesa.',
    storyQuote:
      'Juez de mesa técnica oficial. Control de tiempos, registro y trazabilidad en cada ronda.',
    waInviteNote:
      'te hacemos llegar tu designación oficial como Juez de Mesa Técnica',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    accentRgb: '56, 189, 248',
    badgeText: '#071720',
  },
  organizador: {
    key: 'organizador',
    label: 'Organizador',
    badge: 'Organizador',
    guestLabel: 'Comité organizador',
    storyEyebrow: 'COMITÉ ORGANIZADOR  ·  3.ª EDICIÓN',
    storyTitle: 'ORGANIZADOR',
    headline: 'Acreditación oficial · Comité organizador',
    message:
      'Detrás de cada edición hay un equipo que cuida cada detalle. Gracias por liderar la organización de esta tercera edición.',
    storyQuote:
      'Parte del comité organizador de la competencia de resistencia en calistenia del Zulia.',
    waInviteNote:
      'aquí tienes tu acreditación oficial como parte del comité organizador',
    accent: '#f5b942',
    accentSoft: 'rgba(245, 185, 66, 0.16)',
    accentRgb: '245, 185, 66',
    badgeText: '#161004',
  },
  staff: {
    key: 'staff',
    label: 'Staff',
    badge: 'Staff oficial',
    guestLabel: 'Staff oficial',
    storyEyebrow: 'OPERACIÓN Y LOGÍSTICA  ·  3.ª EDICIÓN',
    storyTitle: 'STAFF OFICIAL',
    headline: 'Acreditación oficial · Staff de competencia',
    message:
      'La operación en tarima exige orden, puntualidad y criterio. Contamos con tu trabajo para que cada ronda se desarrolle de forma impecable.',
    storyQuote:
      'Equipo oficial de operación y logística en tarima durante toda la competencia.',
    waInviteNote:
      'te enviamos tu acreditación oficial como parte del Staff de operación en tarima',
    accent: '#818cf8',
    accentSoft: 'rgba(129, 140, 248, 0.16)',
    accentRgb: '129, 140, 248',
    badgeText: '#0d0f24',
  },
  protocolo: {
    key: 'protocolo',
    label: 'Protocolo',
    badge: 'Protocolo',
    guestLabel: 'Protocolo oficial',
    storyEyebrow: 'PROTOCOLO Y RECEPCIÓN  ·  3.ª EDICIÓN',
    storyTitle: 'PROTOCOLO',
    headline: 'Acreditación oficial · Protocolo y recepción',
    message:
      'La atención a atletas, aliados e invitados refleja la seriedad del evento. Confiamos en tu criterio para recibirlos con el mejor estándar.',
    storyQuote:
      'Equipo oficial de protocolo, recepción y atención a atletas, marcas e invitados.',
    waInviteNote:
      'te enviamos tu acreditación oficial como parte del equipo de Protocolo y recepción',
    accent: '#34d399',
    accentSoft: 'rgba(52, 211, 153, 0.16)',
    accentRgb: '52, 211, 153',
    badgeText: '#061a12',
  },
  produccion: {
    key: 'produccion',
    label: 'Producción',
    badge: 'Producción AV',
    guestLabel: 'Equipo de producción',
    storyEyebrow: 'PRODUCCIÓN AUDIOVISUAL  ·  3.ª EDICIÓN',
    storyTitle: 'PRODUCCIÓN',
    headline: 'Acreditación oficial · Producción audiovisual',
    message:
      'La calidad visual de un evento define cómo se recuerda. Confiamos en tu criterio técnico para documentar cada ronda con estándar profesional.',
    storyQuote:
      'Equipo oficial de producción audiovisual y cobertura visual de la 3.ª edición.',
    waInviteNote:
      'te enviamos tu acreditación oficial como parte del equipo de Producción audiovisual',
    accent: '#c084fc',
    accentSoft: 'rgba(192, 132, 252, 0.16)',
    accentRgb: '192, 132, 252',
    badgeText: '#160924',
  },
  animador: {
    key: 'animador',
    label: 'Animación',
    badge: 'Animación oficial',
    guestLabel: 'Conducción oficial',
    storyEyebrow: 'CONDUCCIÓN Y ANIMACIÓN  ·  3.ª EDICIÓN',
    storyTitle: 'ANIMACIÓN',
    headline: 'Acreditación oficial · Conducción y animación',
    message:
      'Conducir el ritmo de una competencia exige presencia, criterio y dominio de escena. Contamos con tu voz para guiar cada ronda ante el público.',
    storyQuote:
      'Conducción y animación oficial en tarima durante toda la 3.ª edición.',
    waInviteNote:
      'te enviamos tu acreditación oficial como parte del equipo de Conducción y Animación',
    accent: '#fb7185',
    accentSoft: 'rgba(251, 113, 133, 0.16)',
    accentRgb: '251, 113, 133',
    badgeText: '#1e080d',
  },
  medico: {
    key: 'medico',
    label: 'Equipo médico',
    badge: 'Equipo médico',
    guestLabel: 'Acreditación médica',
    storyEyebrow: 'SALUD Y PRIMEROS AUXILIOS  ·  3.ª EDICIÓN',
    storyTitle: 'EQUIPO MÉDICO',
    headline: 'Acreditación oficial · Equipo médico',
    message:
      'La seguridad de cada atleta está por encima de cualquier marca. Contamos con tu criterio clínico para el chequeo previo y la atención durante toda la jornada.',
    storyQuote:
      'Equipo médico oficial. Chequeo previo y atención de primeros auxilios durante toda la competencia.',
    waInviteNote:
      'te enviamos tu acreditación oficial como parte del Equipo Médico',
    accent: '#ef4444',
    accentSoft: 'rgba(239, 68, 68, 0.16)',
    accentRgb: '239, 68, 68',
    badgeText: '#ffffff',
  },
};

export const INVITE_ROLE_LIST: InviteRole[] = [
  INVITE_ROLES.juez,
  INVITE_ROLES.mesa,
  INVITE_ROLES.organizador,
  INVITE_ROLES.staff,
  INVITE_ROLES.protocolo,
  INVITE_ROLES.produccion,
  INVITE_ROLES.animador,
  INVITE_ROLES.medico,
];

export const INVITE_EVENT = {
  name: 'Endurance at the Limit',
  edition: '3.ª Edición',
  date: 'Sábado 09 de enero',
  dateShort: '09 DE ENERO',
  venue: 'Ecoland, Maracaibo',
  siteUrl: 'https://endurance.fortisworkout.org',
  siteLabel: 'endurance.fortisworkout.org',
  instagram: '@fortisworkout',
  whatsapp: '584126134013',
};

export function normalizeRole(raw?: string | null): InviteRoleKey {
  const clean = (raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (clean === 'arbitro' || clean === 'juez') return 'juez';
  if (
    clean === 'mesa' ||
    clean === 'mesa-tecnica' ||
    clean === 'mesatecnica' ||
    clean === 'mesa tecnica' ||
    clean === 'juez-mesa' ||
    clean === 'tecnica'
  ) {
    return 'mesa';
  }
  if (clean === 'organizador' || clean === 'org') return 'organizador';
  if (clean === 'staff') return 'staff';
  if (clean === 'protocolo') return 'protocolo';
  if (clean === 'produccion' || clean === 'audiovisual' || clean === 'media' || clean === 'prensa') {
    return 'produccion';
  }
  if (clean === 'animador' || clean === 'animadora' || clean === 'animacion' || clean === 'host' || clean === 'locutor') {
    return 'animador';
  }
  if (
    clean === 'medico' ||
    clean === 'medica' ||
    clean === 'salud' ||
    clean === 'paramedico' ||
    clean === 'primeros-auxilios' ||
    clean === 'equipo-medico'
  ) {
    return 'medico';
  }
  return 'juez';
}

export function cleanGuestName(raw?: string | null): string {
  return (raw || '').replace(/\s+/g, ' ').trim().slice(0, 48);
}

export function buildInviteUrl(role: InviteRoleKey, name: string): string {
  const params = new URLSearchParams();
  params.set('rol', role);
  const trimmed = cleanGuestName(name);
  if (trimmed) params.set('nombre', trimmed);
  return `${INVITE_EVENT.siteUrl}/invitacion?${params.toString()}`;
}

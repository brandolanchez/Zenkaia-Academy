export type InviteRoleKey = 'juez' | 'organizador' | 'staff' | 'protocolo';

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
    accent: '#e6a83a',
    accentSoft: 'rgba(230, 168, 58, 0.16)',
    accentRgb: '230, 168, 58',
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
    accent: '#5ea4e6',
    accentSoft: 'rgba(94, 164, 230, 0.16)',
    accentRgb: '94, 164, 230',
    badgeText: '#08131f',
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
    accent: '#3ac28d',
    accentSoft: 'rgba(58, 194, 141, 0.16)',
    accentRgb: '58, 194, 141',
    badgeText: '#061a12',
  },
};

export const INVITE_ROLE_LIST: InviteRole[] = [
  INVITE_ROLES.juez,
  INVITE_ROLES.organizador,
  INVITE_ROLES.staff,
  INVITE_ROLES.protocolo,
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
  const clean = (raw || '').trim().toLowerCase();
  if (clean === 'arbitro' || clean === 'árbitro' || clean === 'juez') return 'juez';
  if (clean === 'organizador' || clean === 'org') return 'organizador';
  if (clean === 'staff') return 'staff';
  if (clean === 'protocolo') return 'protocolo';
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

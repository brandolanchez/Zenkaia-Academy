export type InviteRoleKey = 'juez' | 'organizador' | 'staff' | 'protocolo';

export interface InviteRole {
  key: InviteRoleKey;
  label: string;
  badge: string;
  storyEyebrow: string;
  storyTitle: string;
  headline: string;
  message: string;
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
    storyEyebrow: 'PANEL DE ARBITRAJE · 3.ª EDICIÓN',
    storyTitle: 'JUEZ OFICIAL',
    headline: 'Invitación oficial al panel de jueces',
    message: 'Tu criterio cuida el estándar de cada repetición. Contamos contigo en tarima.',
    accent: '#e25a2a',
    accentSoft: 'rgba(226, 90, 42, 0.16)',
    accentRgb: '226, 90, 42',
    badgeText: '#140a05',
  },
  organizador: {
    key: 'organizador',
    label: 'Organizador',
    badge: 'Organizador',
    storyEyebrow: 'EQUIPO ORGANIZADOR · 3.ª EDICIÓN',
    storyTitle: 'ORGANIZADOR',
    headline: 'Invitación oficial · Equipo organizador',
    message: 'Detrás de cada ronda hay un equipo que hace que todo salga impecable.',
    accent: '#e6a83a',
    accentSoft: 'rgba(230, 168, 58, 0.16)',
    accentRgb: '230, 168, 58',
    badgeText: '#161004',
  },
  staff: {
    key: 'staff',
    label: 'Staff',
    badge: 'Staff oficial',
    storyEyebrow: 'PARTE DEL EQUIPO · 3.ª EDICIÓN',
    storyTitle: 'STAFF OFICIAL',
    headline: 'Invitación oficial · Staff de competencia',
    message: 'El orden, el ritmo y la logística en tarima pasan por tus manos. Contamos contigo.',
    accent: '#5ea4e6',
    accentSoft: 'rgba(94, 164, 230, 0.16)',
    accentRgb: '94, 164, 230',
    badgeText: '#08131f',
  },
  protocolo: {
    key: 'protocolo',
    label: 'Protocolo',
    badge: 'Protocolo',
    storyEyebrow: 'RECEPCIÓN Y ACCESO · 3.ª EDICIÓN',
    storyTitle: 'PROTOCOLO',
    headline: 'Invitación oficial · Equipo de protocolo',
    message: 'Eres la primera cara de Endurance para atletas, acompañantes y marcas aliadas.',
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

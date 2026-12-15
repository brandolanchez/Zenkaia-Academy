import type { Metadata } from 'next';
import Link from 'next/link';
import InvitationCard from '@/components/endurance/InvitationCard';
import {
  INVITE_EVENT,
  INVITE_ROLES,
  cleanGuestName,
  normalizeRole,
} from '@/lib/endurance/invitations';

type SearchParams = Promise<{
  rol?: string;
  role?: string;
  nombre?: string;
  name?: string;
  crear?: string;
}>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const rawRole = sp.rol ?? sp.role;
  const roleKey = normalizeRole(rawRole);
  const role = INVITE_ROLES[roleKey];
  const guest = cleanGuestName(sp.nombre ?? sp.name);

  const title = rawRole
    ? guest
      ? `${guest} · ${role.badge} | ${INVITE_EVENT.name}`
      : `Invitación oficial · ${role.badge} | ${INVITE_EVENT.name}`
    : `Invitaciones oficiales · Equipo | ${INVITE_EVENT.name}`;

  const description = `${role.headline} — ${INVITE_EVENT.date} en ${INVITE_EVENT.venue}. Comparte tu pase en tu historia de Instagram.`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: `${INVITE_EVENT.siteUrl}/invitacion`,
      type: 'website',
    },
  };
}

export default async function EnduranceInvitacionPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const rawRole = sp.rol ?? sp.role;
  const roleKey = normalizeRole(rawRole);
  const guestName = cleanGuestName(sp.nombre ?? sp.name);
  const isPersonalized = Boolean(rawRole) && sp.crear !== '1';

  return (
    <main className="eal-inv-page">
      <div className="eal-hero-grid" aria-hidden />
      <div className="eal-inv-topbar">
        <Link href="/" className="eal-inv-back">
          ← {INVITE_EVENT.siteLabel}
        </Link>
        <span>{INVITE_EVENT.edition} · {INVITE_EVENT.dateShort}</span>
      </div>

      <InvitationCard
        initialRole={roleKey}
        initialName={guestName}
        isPersonalized={isPersonalized}
      />
    </main>
  );
}

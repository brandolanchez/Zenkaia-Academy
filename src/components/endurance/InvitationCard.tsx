'use client';

import { useState, useCallback, useMemo } from 'react';
import { Share2, Download, Check, Copy, MessageCircle, Sparkles, SlidersHorizontal } from 'lucide-react';
import {
  INVITE_EVENT,
  INVITE_ROLES,
  INVITE_ROLE_LIST,
  buildInviteUrl,
  cleanGuestName,
  type InviteRole,
  type InviteRoleKey,
} from '@/lib/endurance/invitations';

interface Props {
  initialRole: InviteRoleKey;
  initialName: string;
  isPersonalized: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTrackedCenter(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number
) {
  const chars = Array.from(text);
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(chars.length - 1, 0);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + tracking;
  }
}

async function generateStoryPngBlob(role: InviteRole, guestName: string): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  // Resolve active Next.js localFont families from the .eal container
  const ealEl = document.querySelector('.eal');
  const computed = ealEl ? getComputedStyle(ealEl) : null;
  const displayFont = computed?.getPropertyValue('--eal-display-font').trim() || 'Anton, Impact, sans-serif';
  const sansFont = computed?.getPropertyValue('--font-main').trim() || 'system-ui, sans-serif';

  // 1. Deep Obsidian Base
  ctx.fillStyle = '#090c10';
  ctx.fillRect(0, 0, W, H);

  // 2. Atmospheric Role Glow (top-center + subtle bottom ember)
  const g1 = ctx.createRadialGradient(W / 2, 520, 30, W / 2, 520, 620);
  g1.addColorStop(0, `rgba(${role.accentRgb}, 0.28)`);
  g1.addColorStop(0.55, `rgba(${role.accentRgb}, 0.08)`);
  g1.addColorStop(1, 'rgba(9, 12, 16, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(W / 2, 1620, 20, W / 2, 1620, 480);
  g2.addColorStop(0, `rgba(${role.accentRgb}, 0.16)`);
  g2.addColorStop(1, 'rgba(9, 12, 16, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // 3. Subtle Tactical Grid (faded toward edges)
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let x = 72; x < W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 180);
    ctx.lineTo(x, H - 180);
    ctx.stroke();
  }
  for (let y = 180; y < H - 180; y += 72) {
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(W - 60, y);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Crisp Architectural Outer Frame (inside Instagram Stories 9:16 safe zone)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 64, 206, W - 128, H - 412, 28);
  ctx.stroke();

  // Top accent bar centered on frame
  ctx.fillStyle = role.accent;
  drawRoundedRect(ctx, W / 2 - 90, 204, 180, 6, 3);
  ctx.fill();

  // 5. Load logos in parallel
  const [enduranceLogo, ecolandLogo] = await Promise.all([
    loadImage('/images/endurance/logo.webp'),
    loadImage('/images/endurance/ecoland-logo.png'),
  ]);

  // Top Eyebrow
  ctx.fillStyle = 'rgba(245, 242, 236, 0.65)';
  ctx.font = `700 22px ${sansFont}`;
  ctx.textBaseline = 'middle';
  drawTrackedCenter(ctx, 'ENDURANCE AT THE LIMIT  ·  3.ª EDICIÓN', W / 2, 268, 4.2);

  // Endurance Logo
  if (enduranceLogo) {
    const ew = 370;
    const eh = Math.round((enduranceLogo.naturalHeight / enduranceLogo.naturalWidth) * ew);
    ctx.drawImage(enduranceLogo, (W - ew) / 2, 312, ew, eh);
  }

  // Role Eyebrow Pill
  const pillW = 660;
  const pillH = 54;
  const pillX = (W - pillW) / 2;
  const pillY = 678;
  ctx.fillStyle = role.accentSoft;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10);
  ctx.fill();
  ctx.strokeStyle = `rgba(${role.accentRgb}, 0.55)`;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10);
  ctx.stroke();

  ctx.fillStyle = role.accent;
  ctx.font = `800 21px ${sansFont}`;
  drawTrackedCenter(ctx, role.storyEyebrow, W / 2, pillY + pillH / 2 + 1, 2.8);

  // Hero Role Title in Anton
  ctx.fillStyle = '#f5f2ec';
  ctx.font = `400 132px ${displayFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(role.storyTitle, W / 2, 826);

  // Accent Hairline Rule
  ctx.fillStyle = role.accent;
  drawRoundedRect(ctx, W / 2 - 110, 912, 220, 5, 3);
  ctx.fill();

  // Personalized Guest Name Block (or clean general invite)
  const cleanName = cleanGuestName(guestName);
  let nextY = 988;
  if (cleanName) {
    ctx.fillStyle = 'rgba(163, 167, 171, 0.9)';
    ctx.font = `700 22px ${sansFont}`;
    drawTrackedCenter(ctx, role.guestLabel.toUpperCase(), W / 2, 964, 4.6);

    const upperName = cleanName.toUpperCase();
    let nameSize = 74;
    ctx.font = `400 ${nameSize}px ${displayFont}`;
    while (ctx.measureText(upperName).width > W - 210 && nameSize > 44) {
      nameSize -= 4;
      ctx.font = `400 ${nameSize}px ${displayFont}`;
    }
    ctx.fillStyle = role.accent;
    ctx.textAlign = 'center';
    ctx.fillText(upperName, W / 2, 1044);
    nextY = 1134;
  } else {
    nextY = 1004;
  }

  // Prestige 2-line Story statement (shows their followers why they were hand-picked)
  ctx.fillStyle = 'rgba(245, 242, 236, 0.88)';
  ctx.font = `600 32px ${sansFont}`;
  ctx.textAlign = 'center';
  const msgLines = wrapText(ctx, role.storyQuote, W - 230);
  msgLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, nextY + i * 46);
  });

  // Event Info Card (Date + Venue)
  const cardX = 124;
  const cardY = cleanName ? 1266 : 1196;
  const cardW = W - 248;
  const cardH = 196;
  ctx.fillStyle = 'rgba(20, 26, 33, 0.92)';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.stroke();

  ctx.fillStyle = role.accent;
  ctx.font = `800 22px ${sansFont}`;
  drawTrackedCenter(ctx, 'FECHA CONFIRMADA · SEDE OFICIAL', W / 2, cardY + 46, 3.6);

  ctx.fillStyle = '#f5f2ec';
  ctx.font = `400 66px ${displayFont}`;
  ctx.textAlign = 'center';
  ctx.fillText('SÁBADO 09 DE ENERO', W / 2, cardY + 106);

  ctx.fillStyle = '#b4bac2';
  ctx.font = `700 26px ${sansFont}`;
  ctx.fillText('ECOLAND, MARACAIBO', W / 2, cardY + 158);

  // Ecoland Venue Logo + Footer Handle
  if (ecolandLogo) {
    const cw = 240;
    const ch = Math.round((ecolandLogo.naturalHeight / ecolandLogo.naturalWidth) * cw);
    ctx.drawImage(ecolandLogo, (W - cw) / 2, cardY + cardH + 44, cw, ch);
  }

  ctx.fillStyle = 'rgba(245, 242, 236, 0.55)';
  ctx.font = `700 22px ${sansFont}`;
  drawTrackedCenter(ctx, '@FORTISWORKOUT  ·  ENDURANCE.FORTISWORKOUT.ORG', W / 2, 1666, 2.4);

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo generar la imagen'));
    }, 'image/png', 0.98);
  });
}

export default function InvitationCard({ initialRole, initialName, isPersonalized }: Props) {
  const [roleKey, setRoleKey] = useState<InviteRoleKey>(initialRole);
  const [guestName, setGuestName] = useState<string>(initialName);
  const [showBuilder, setShowBuilder] = useState<boolean>(!isPersonalized);
  const [busy, setBusy] = useState<boolean>(false);
  const [status, setStatus] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const role = INVITE_ROLES[roleKey];
  const displayName = cleanGuestName(guestName);

  const inviteUrl = useMemo(() => buildInviteUrl(roleKey, guestName), [roleKey, guestName]);

  const confirmWaHref = useMemo(() => {
    const who = displayName ? ` Soy ${displayName}.` : '';
    const text = `Hola Brando, recibí mi invitación oficial como ${role.badge} para Endurance at the Limit (09 de enero).${who} ¡Confirmado!`;
    return `https://wa.me/${INVITE_EVENT.whatsapp}?text=${encodeURIComponent(text)}`;
  }, [displayName, role.badge]);

  const sendInviteWaHref = useMemo(() => {
    const greeting = displayName ? `Hola ${displayName}, ` : 'Hola, ';
    const text = `${greeting}${role.waInviteNote} de Endurance at the Limit (sábado 09 de enero en Ecoland, Maracaibo). Abre tu pase oficial aquí y compártelo en tu historia: ${inviteUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [displayName, role.waInviteNote, inviteUrl]);

  const triggerDownload = useCallback((blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, []);

  const fileSlug = useMemo(() => {
    const namePart = displayName
      ? '-' + displayName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : '';
    return `invitacion-${role.key}${namePart}-endurance.png`;
  }, [displayName, role.key]);

  const handleShareStory = useCallback(async () => {
    setBusy(true);
    setStatus('');
    try {
      const blob = await generateStoryPngBlob(role, guestName);
      const file = new File([blob], fileSlug, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };

      if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          files: [file],
          title: `${role.storyTitle} · ${INVITE_EVENT.name}`,
          text: `${role.badge} en Endurance at the Limit · 09 de enero en Ecoland, Maracaibo. ${INVITE_EVENT.instagram}`,
        });
        setStatus('Listo — selecciona Instagram → Historias y etiqueta a @fortisworkout.');
      } else {
        triggerDownload(blob, fileSlug);
        setStatus('Imagen 9:16 guardada. Súbela directo a tu historia de Instagram y etiqueta a @fortisworkout.');
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setStatus('No pudimos abrir el menú de compartir. Usa el botón de descargar 9:16.');
      }
    } finally {
      setBusy(false);
    }
  }, [role, guestName, fileSlug, triggerDownload]);

  const handleDownload = useCallback(async () => {
    setBusy(true);
    setStatus('');
    try {
      const blob = await generateStoryPngBlob(role, guestName);
      triggerDownload(blob, fileSlug);
      setStatus('Imagen 9:16 descargada (1080×1920) lista para subir a tu historia.');
    } catch {
      setStatus('Hubo un problema generando la imagen. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }, [role, guestName, fileSlug, triggerDownload]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatus(`Enlace: ${inviteUrl}`);
    }
  }, [inviteUrl]);

  return (
    <div
      className="eal-inv-shell"
      style={
        {
          '--inv-accent': role.accent,
          '--inv-accent-soft': role.accentSoft,
          '--inv-accent-rgb': role.accentRgb,
          '--inv-badge-text': role.badgeText,
        } as React.CSSProperties
      }
    >
      {/* Panel rápido para el organizador (visible al abrir /invitacion sin params, oculto en links personalizados) */}
      {showBuilder && (
        <section className="eal-inv-builder" aria-label="Generador de invitaciones">
          <div className="eal-inv-builder-head">
            <span className="eal-inv-builder-tag">
              <Sparkles size={14} aria-hidden />
              Crear pase de invitación
            </span>
            <span className="eal-inv-builder-hint">Elige el rol, escribe el nombre y envía el enlace</span>
          </div>

          <div className="eal-inv-role-tabs" role="tablist" aria-label="Rol del invitado">
            {INVITE_ROLE_LIST.map(r => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={roleKey === r.key}
                className={`eal-inv-role-pill${roleKey === r.key ? ' is-active' : ''}`}
                style={
                  {
                    '--pill-accent': r.accent,
                    '--pill-text': r.badgeText,
                  } as React.CSSProperties
                }
                onClick={() => setRoleKey(r.key)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="eal-inv-builder-row">
            <label className="eal-inv-field">
              <span className="eal-sr">Nombre del invitado</span>
              <input
                type="text"
                value={guestName}
                onChange={e => setGuestName(e.target.value)}
                placeholder="Nombre del invitado (ej. Carlos Pérez)"
                maxLength={48}
                autoComplete="off"
              />
            </label>
            <button type="button" className="eal-inv-mini-btn" onClick={handleCopyLink}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copiado' : 'Copiar link'}
            </button>
            <a
              href={sendInviteWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="eal-inv-mini-btn is-wa"
            >
              <MessageCircle size={16} />
              Enviar WA
            </a>
          </div>
        </section>
      )}

      {/* CARD COMPACTA DE INVITACIÓN OFICIAL */}
      <article className="eal-inv-card">
        <div className="eal-inv-card-glow" aria-hidden />
        <div className="eal-inv-card-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/endurance/logo-nav.webp"
            alt="Endurance at the Limit"
            width={140}
            height={124}
            className="eal-inv-logo"
          />
          <span className="eal-inv-badge">{role.badge}</span>
        </div>

        <div className="eal-inv-card-body">
          <p className="eal-inv-eyebrow">{role.storyEyebrow}</p>
          <h1 className="eal-display eal-inv-title">{role.storyTitle}</h1>

          {displayName && (
            <div className="eal-inv-guest">
              <span>{role.guestLabel}</span>
              <strong className="eal-display">{displayName}</strong>
            </div>
          )}

          <p className="eal-inv-msg">{role.message}</p>
        </div>

        <div className="eal-inv-facts">
          <div>
            <span>Fecha</span>
            <strong>{INVITE_EVENT.date}</strong>
          </div>
          <div>
            <span>Sede oficial</span>
            <strong>{INVITE_EVENT.venue}</strong>
          </div>
        </div>

        <div className="eal-inv-card-foot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/endurance/ecoland-logo.png"
            alt="Ecoland — Sede Oficial"
            width={118}
            height={44}
            className="eal-inv-ecoland"
          />
          <span className="eal-inv-handle">{INVITE_EVENT.instagram}</span>
        </div>
      </article>

      {/* Si abrieron un link con rol pero sin nombre, pueden agregar su nombre aquí si quieren */}
      {isPersonalized && !initialName && (
        <label className="eal-inv-inline-name">
          <span>Agrega tu nombre para la historia (opcional)</span>
          <input
            type="text"
            value={guestName}
            onChange={e => setGuestName(e.target.value)}
            placeholder="Tu nombre y apellido"
            maxLength={48}
          />
        </label>
      )}

      {/* ACCIONES PRINCIPALES (1 toque para compartir en Instagram Stories) */}
      <div className="eal-inv-actions">
        <button
          type="button"
          className="eal-btn eal-btn-primary eal-btn-block eal-inv-share-btn"
          onClick={handleShareStory}
          disabled={busy}
        >
          <Share2 size={18} aria-hidden />
          {busy ? 'Generando historia 9:16...' : 'Compartir en mi historia'}
        </button>

        <div className="eal-inv-sub-actions">
          <button
            type="button"
            className="eal-btn eal-btn-ghost eal-inv-sec-btn"
            onClick={handleDownload}
            disabled={busy}
          >
            <Download size={16} aria-hidden />
            Descargar 9:16
          </button>

          <a
            href={confirmWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="eal-btn eal-btn-ghost eal-inv-sec-btn is-wa-ghost"
          >
            <MessageCircle size={16} aria-hidden />
            Confirmar asistencia
          </a>
        </div>

        {status && (
          <p className="eal-inv-status" role="status">
            {status}
          </p>
        )}
      </div>

      {/* Toggle discreto por si el organizador quiere cambiar de rol desde un link personalizado */}
      {isPersonalized && (
        <button
          type="button"
          className="eal-inv-toggle-builder"
          onClick={() => setShowBuilder(v => !v)}
        >
          <SlidersHorizontal size={13} aria-hidden />
          {showBuilder ? 'Ocultar generador' : 'Crear otro pase'}
        </button>
      )}
    </div>
  );
}

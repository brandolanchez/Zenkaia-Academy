'use client';

import { useMemo, useState, useCallback, useSyncExternalStore } from 'react';
import { Zap, Copy, MessageCircle, Search, Download, RotateCcw, Check, X } from 'lucide-react';

export interface Prospect {
  id: string;
  prio: string;
  cat: string;
  marca: string;
  ciudad: string;
  paquete: string;
  contacto: string;
  tel: string;
  wa: string;
  ig: string;
  email: string;
  tpl: string;
  mcbo: boolean;
}

type StatusKey = 'pending' | 'sent' | 'replied' | 'skip';
type ProspectState = { status?: StatusKey; customMsg?: string; ts?: string };
type StateMap = Record<string, ProspectState>;

const STORE_KEY = 'eal_disparo_state_v1';
const TODAY_KEY = () => `eal_disparo_today_${new Date().toISOString().slice(0, 10)}`;

const PRIO_TABS = [
  { key: 'ALL', label: 'Todas' },
  { key: '1 - Tibios', label: '1 · Tibios' },
  { key: '2 - Fáciles ($50 / Especie)', label: '2 · Fáciles ($50 / Producto)' },
  { key: '3 - Ticket Medio ($150 Categoría)', label: '3 · Ticket Medio ($150)' },
  { key: '4 - Ticket Grande ($300+ / Corporativo)', label: '4 · Ticket Grande ($300+)' },
  { key: '5 - Podcasts y Medios (Difusión)', label: '5 · Podcasts y Medios' },
];

const STATUS_TABS: { key: StatusKey | 'all'; label: string }[] = [
  { key: 'pending', label: 'Pendientes' },
  { key: 'sent', label: 'Enviados' },
  { key: 'replied', label: 'Respondieron' },
  { key: 'skip', label: 'Descartados' },
  { key: 'all', label: 'Todos' },
];

// Lightweight localStorage store via useSyncExternalStore (zero hydration mismatch, React 19 clean)
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}
function notify() {
  listeners.forEach(fn => fn());
}

const EMPTY_RAW = '{}';
function getStateSnapshot(): string {
  try {
    return localStorage.getItem(STORE_KEY) || EMPTY_RAW;
  } catch {
    return EMPTY_RAW;
  }
}
function getTodaySnapshot(): number {
  try {
    return Number(localStorage.getItem(TODAY_KEY()) || '0');
  } catch {
    return 0;
  }
}
function writeState(next: StateMap) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
    notify();
  } catch {
    // ignore quota errors
  }
}
function setToday(n: number) {
  try {
    localStorage.setItem(TODAY_KEY(), String(n));
    notify();
  } catch {
    // ignore
  }
}

function cleanBrand(marca: string): string {
  return marca.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildMessage(r: Prospect, custom?: string): string {
  if (custom) return custom;
  const m = cleanBrand(r.marca);
  const isBancamiga = m.toLowerCase().includes('bancamiga');

  switch (r.tpl) {
    case 'WA-1':
      return `Hola equipo de ${m}, les escribe Brando Lanchez de Fortis Workout. Espero que estén bien.\n\nLes escribo porque ya tenemos fecha confirmada para la 3.ª edición de Endurance at the Limit: será el sábado 09 de enero en Ecoland, Maracaibo.\n\nComo ya trabajamos muy bien juntos en la edición pasada, quise escribirles primero a ustedes para saber si les gustaría volver a ser parte del evento. Si les interesa, les paso el dossier con las opciones de patrocinio y presencia de marca para que lo revisen con calma.\n\nQuedo atento, un saludo grande.`;

    case 'WA-2':
      return `Hola, gente de ${m}, ¿cómo están? Les escribe Brando Lanchez, de @fortisworkout.\n\nEl sábado 09 de enero hacemos en Ecoland, Maracaibo la 3.ª edición de Endurance at the Limit, la competencia de resistencia en calistenia del Zulia (40 atletas en 2 categorías y más de 160 personas del mundo fitness).\n\nQuería ver si les provoca sumarse como aliados: pueden entrar desde $50 o en intercambio con pases o membresías para los ganadores del podio. A cambio salen en el backdrop oficial, en nuestra web (endurance.fortisworkout.org), menciones todo el evento y en los Reels, además de invitar a sus atletas a competir.\n\n¿Con quién puedo hablar para pasarles el dossier en PDF?`;

    case 'WA-3':
      return `Hola, gente de ${m}, ¿cómo están? Les escribe Brando Lanchez, de @fortisworkout.\n\nEl sábado 09 de enero hacemos la 3.ª edición de Endurance at the Limit en Ecoland, Maracaibo — vamos a tener 40 atletas compitiendo y más de 160 personas en el lugar.\n\nLes escribo porque estamos cerrando marcas locales para el evento. No hace falta poner efectivo: pueden entrar en intercambio aportando producto o bonos (desde $50 a precio de venta) y salen igual en el backdrop oficial, en endurance.fortisworkout.org, en menciones en vivo y etiquetados en nuestros Reels.\n\n¿Les paso el dossier cortico en PDF para que lo vean?`;

    case 'WA-4':
      return `Hola, gente de ${m}, ¿cómo están? Soy Brando Lanchez, organizador de Endurance at the Limit (@fortisworkout).\n\nEl sábado 09 de enero hacemos nuestra 3.ª edición en Ecoland, Maracaibo: 40 atletas de calistenia compitiendo contra el reloj, más de 160 personas en vivo y cobertura audiovisual completa.\n\nPensé directo en ${m} porque el público es 100 % suyo. Tenemos patrocinio de categoría ($150, en efectivo o combinado con producto) donde entregan el premio en el podio, o entrada en intercambio equipando a los ganadores.\n\nPueden ver el evento aquí: https://endurance.fortisworkout.org#sponsors\n\n¿Les paso el dossier en PDF para que lo evalúen?`;

    case 'WA-5':
      return `Hola, buen día al equipo de ${m}. Les escribe Brando Lanchez, organizador de Endurance at the Limit (@fortisworkout).\n\nEl sábado 09 de enero realizamos en Ecoland, Maracaibo la 3.ª edición de nuestra competencia de resistencia en calistenia: evento formal con reglamento, 3 jueces por atleta, chequeo médico, 40 competidores y más de 160 asistentes (público joven y activo de Maracaibo).\n\nQueremos invitar a ${m} a entrar como patrocinador principal ($300, un solo cupo con espacio para stand o activación en Ecoland) o patrocinador de categoría ($150, solo 2 cupos, con entrega en podio, backdrop, web y Reels).\n\nAquí pueden ver el evento: https://endurance.fortisworkout.org#sponsors\n\n¿Con quién de mercadeo o gerencia me recomiendan hablar para pasarles el dossier en PDF?`;

    case 'WA-6': {
      const extra = isBancamiga
        ? ' De hecho, actualmente recibimos las inscripciones del evento por Pago Móvil Bancamiga.'
        : '';
      return `Buenos días al equipo de Mercadeo / RSE de ${m}. Les escribe Brando Lanchez, organizador de Endurance at the Limit (Fortis Workout, Maracaibo).\n\nEl sábado 09 de enero realizaremos nuestra 3.ª edición en Ecoland Club, Maracaibo. Es una competencia formal de calistenia con reglamento oficial, 3 jueces por atleta, chequeo médico, dos categorías (Élite y Alfa Junior, desde los 15 años) y más de 160 personas presenciales.${extra}\n\nQuisiera hacerles llegar nuestro dossier de patrocinio para evaluar si podemos trabajar juntos en esta edición (apoyo deportivo, hidratación oficial o presencia de marca).\n\n¿Me podrían indicar el correo o contacto de la persona encargada de patrocinios para enviarle el PDF? Gracias de antemano.`;
    }

    case 'WA-7':
      return `Hola, equipo de mercadeo de ${m}. Les escribe Brando Lanchez, de @fortisworkout.\n\nEl sábado 09 de enero hacemos en Ecoland, Maracaibo la 3.ª edición de Endurance at the Limit (+160 personas en vivo y una comunidad fitness muy activa en la ciudad).\n\nQuería proponerles dos ideas concretas:\n1. Llevarles una mini-exhibición o reto rápido de calistenia de unos 30–40 minutos en el mall antes del evento (llevamos a los atletas, genera movimiento en vivo y contenido para las redes del mall sin costo para ustedes), o\n2. Sumarlos como patrocinadores en nuestro backdrop, web (endurance.fortisworkout.org) y Reels.\n\n¿Con quién de mercadeo o eventos puedo coordinar para pasarles el dossier?`;

    case 'WA-8':
    default:
      return `Qué más gente de ${m}, ¿todo bien? Soy Brando Lanchez, de @fortisworkout.\n\nLes escribo directo: el sábado 09 de enero hacemos aquí en Maracaibo (en Ecoland) la 3.ª edición de Endurance at the Limit, la competencia de resistencia en calistenia del Zulia, y la movida ahorita está creciendo durísimo.\n\nSi les provoca llevar un tema distinto al programa —hablar de calistenia real, el movimiento en Maracaibo y lo que viene el 09 de enero— me encantaría pasar a conversar con ustedes (y si se animan, llevamos a uno de nuestros atletas Élite).\n\n¿Les cuadra la idea para coordinar antes del 09?`;
  }
}

function buildQuickReply(r: Prospect, kind: 'dossier' | 'followup' | 'intercambio' | 'cierre'): string {
  const m = cleanBrand(r.marca);
  if (kind === 'dossier') {
    return `Buenísimo. Aquí tienen el dossier completo de patrocinio en PDF:\nhttps://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf\n\nPara ${m}, lo que mejor les cuadraría es ${r.paquete || 'Aliado oficial ($50 o en producto/servicio)'}. Estamos cerrando logos pronto para impresión — échenle un ojo y me dicen qué opinan.`;
  }
  if (kind === 'followup') {
    return `Hola, gente de ${m}, ¿cómo van? Les escribo rapidito porque esta semana cerramos la lista de marcas para mandar a imprimir el backdrop de Endurance at the Limit (09 de enero en Ecoland) y todavía tengo espacio disponible.\n\n¿Pudieron revisar la propuesta?`;
  }
  if (kind === 'intercambio') {
    return `Te entiendo perfecto. Por eso mismo armamos la opción de intercambio: pueden entrar aportando producto o servicios (desde $50 a precio de venta, sin sacar efectivo) o mitad producto y mitad efectivo, con la misma presencia en el backdrop, la web, menciones y Reels.\n\nDime con qué les queda cómodo entrar y lo cuadramos a su medida.`;
  }
  return `Buenísimo, bienvenidos a la 3.ª edición de Endurance at the Limit.\n\nPara montarlos de una vez en la web y en el arte del backdrop, pásame por favor:\n1. El logo en buena calidad (PNG sin fondo, SVG o PDF).\n2. Su @ de Instagram para etiquetarlos en los anuncios y Reels.\n3. Qué día cuadramos el pago o la entrega del producto (ideal antes del 06 de enero).`;
}

async function copyClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

export default function DisparoBoard({ prospects }: { prospects: Prospect[] }) {
  const rawState = useSyncExternalStore(subscribe, getStateSnapshot, () => EMPTY_RAW);
  const todayCount = useSyncExternalStore(subscribe, getTodaySnapshot, () => 0);
  const state: StateMap = useMemo(() => {
    try {
      return JSON.parse(rawState) as StateMap;
    } catch {
      return {};
    }
  }, [rawState]);

  const [q, setQ] = useState('');
  const [prio, setPrio] = useState('ALL');
  const [stFilter, setStFilter] = useState<StatusKey | 'all'>('pending');
  const [noEmail, setNoEmail] = useState(true);
  const [mcboOnly, setMcboOnly] = useState(true);
  const [directOnly, setDirectOnly] = useState(false);
  const [limit, setLimit] = useState(40);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(prev => (prev === msg ? '' : prev)), 3200);
  }, []);

  const getSt = useCallback((id: string): StatusKey => state[id]?.status || 'pending', [state]);

  const updateStatus = useCallback(
    (id: string, status: StatusKey) => {
      const next: StateMap = {
        ...state,
        [id]: { ...state[id], status, ts: new Date().toISOString() },
      };
      writeState(next);
    },
    [state]
  );

  const updateCustomMsg = useCallback(
    (id: string, customMsg: string) => {
      const next: StateMap = {
        ...state,
        [id]: { ...state[id], status: getSt(id), customMsg },
      };
      writeState(next);
    },
    [state, getSt]
  );

  const fireWA = useCallback(
    async (r: Prospect) => {
      if (!r.wa) return;
      const msg = buildMessage(r, state[r.id]?.customMsg);
      await copyClipboard(msg);
      window.open(`https://wa.me/${r.wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      if (getSt(r.id) === 'pending') {
        setToday(todayCount + 1);
        updateStatus(r.id, 'sent');
      }
      showToast(`WhatsApp abierto para ${r.marca} — solo dale Enviar.`);
    },
    [state, getSt, todayCount, updateStatus, showToast]
  );

  const fireIG = useCallback(
    async (r: Prospect) => {
      const msg = buildMessage(r, state[r.id]?.customMsg);
      await copyClipboard(msg);
      if (r.ig) {
        window.open(`https://www.instagram.com/${encodeURIComponent(r.ig)}/`, '_blank', 'noopener,noreferrer');
        showToast(`Copiado para ${r.marca}. En @${r.ig} toca Mensaje → Pegar → Enviar.`);
      } else {
        const query = encodeURIComponent(`instagram ${r.marca} Maracaibo`);
        window.open(`https://www.google.com/search?q=${query}`, '_blank', 'noopener,noreferrer');
        showToast(`Copiado para ${r.marca}. Abre su IG en resultados y pega.`);
      }
      if (getSt(r.id) === 'pending') {
        setToday(todayCount + 1);
        updateStatus(r.id, 'sent');
      }
    },
    [state, getSt, todayCount, updateStatus, showToast]
  );

  const exportCsv = useCallback(() => {
    const header = ['Orden', 'Prioridad', 'Marca', 'Plantilla', 'IG', 'Telefono', 'Estado', 'Fecha'];
    const lines = [header.join(',')];
    for (const r of prospects) {
      const s = state[r.id];
      const vals = [r.id, r.prio, r.marca, r.tpl, r.ig ? `@${r.ig}` : '', r.tel, s?.status || 'pending', s?.ts || ''].map(
        v => `"${String(v).replace(/"/g, '""')}"`
      );
      lines.push(vals.join(','));
    }
    const blob = new Blob([`\ufeff${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `avance_disparo_sponsors_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    showToast('CSV de avance descargado.');
  }, [prospects, state, showToast]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const out = prospects.filter(r => {
      if (noEmail && r.email) return false;
      if (mcboOnly && !r.mcbo) return false;
      if (directOnly && !r.ig && !r.wa) return false;
      if (prio !== 'ALL' && r.prio !== prio) return false;
      const st = getSt(r.id);
      if (stFilter !== 'all' && st !== stFilter) return false;
      if (term) {
        const hay = `${r.marca} ${r.cat} ${r.contacto} ${r.ciudad} ${r.tpl}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    const prioRank = (p: string) => parseInt(p, 10) || 9;
    const chanRank = (r: Prospect) => (r.wa ? 0 : r.ig ? 1 : 2);
    return out.sort((a, b) => prioRank(a.prio) - prioRank(b.prio) || chanRank(a) - chanRank(b) || Number(a.id) - Number(b.id));
  }, [prospects, q, noEmail, mcboOnly, directOnly, prio, stFilter, getSt]);

  const totals = useMemo(() => {
    let sent = 0;
    let replied = 0;
    for (const r of prospects) {
      const s = getSt(r.id);
      if (s === 'sent') sent++;
      if (s === 'replied') replied++;
    }
    const direct = filtered.filter(r => r.wa || r.ig).length;
    return { sent, replied, direct };
  }, [prospects, filtered, getSt]);

  const visible = filtered.slice(0, limit);

  return (
    <div className="mail-stack disp">
      <section className="disp-stats">
        <div className="disp-stat">
          <strong>{filtered.length}</strong>
          <span>En esta vista</span>
        </div>
        <div className={`disp-stat ${todayCount >= 25 ? 'is-warn' : 'is-orange'}`}>
          <strong>{todayCount} / 25</strong>
          <span>Disparos hoy (ritmo IG)</span>
        </div>
        <div className="disp-stat">
          <strong>{totals.sent}</strong>
          <span>Total enviados</span>
        </div>
        <div className="disp-stat is-green">
          <strong>{totals.replied}</strong>
          <span>Respondieron</span>
        </div>
        <div className="disp-stat">
          <strong>{totals.direct}</strong>
          <span>Con @IG o WA directo</span>
        </div>
      </section>

      <section className="mail-card disp-controls">
        <div className="disp-row">
          <div className="disp-search-wrap">
            <Search size={16} aria-hidden />
            <input
              type="search"
              value={q}
              onChange={e => {
                setQ(e.target.value);
                setLimit(40);
              }}
              placeholder="Buscar marca, rubro o @instagram..."
            />
          </div>
          <button type="button" className={`disp-pill is-toggle${noEmail ? ' is-on' : ''}`} onClick={() => { setNoEmail(v => !v); setLimit(40); }}>
            Solo sin correo
          </button>
          <button type="button" className={`disp-pill is-toggle${mcboOnly ? ' is-on' : ''}`} onClick={() => { setMcboOnly(v => !v); setLimit(40); }}>
            Solo Maracaibo / Zulia
          </button>
          <button type="button" className={`disp-pill is-toggle${directOnly ? ' is-on' : ''}`} onClick={() => { setDirectOnly(v => !v); setLimit(40); }}>
            Solo @IG o WA directo
          </button>
          <button type="button" className="mail-btn-sm" onClick={exportCsv}>
            <Download size={14} /> Exportar CSV
          </button>
          <button type="button" className="mail-btn-sm" onClick={() => { setToday(0); showToast('Contador de hoy en 0.'); }}>
            <RotateCcw size={14} /> Hoy = 0
          </button>
        </div>

        <div className="disp-row">
          {PRIO_TABS.map(t => (
            <button
              key={t.key}
              type="button"
              className={`disp-pill${prio === t.key ? ' is-active' : ''}`}
              onClick={() => {
                setPrio(t.key);
                setLimit(40);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="disp-row">
          {STATUS_TABS.map(t => (
            <button
              key={t.key}
              type="button"
              className={`disp-pill${stFilter === t.key ? ' is-active' : ''}`}
              onClick={() => {
                setStFilter(t.key);
                setLimit(40);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <div className="disp-info">
        <span>
          Mostrando <strong>{visible.length}</strong> de <strong>{filtered.length}</strong> marcas (primero WhatsApp y @IG directo).
        </span>
        <span>Ritmo seguro en Instagram: tandas de 10–15 DMs y pausa (máx. 25–30/día).</span>
      </div>

      <div className="disp-list">
        {visible.length === 0 && (
          <div className="mail-card">
            <p className="mail-empty">No hay marcas con estos filtros. Prueba quitando algún filtro arriba.</p>
          </div>
        )}

        {visible.map(r => {
          const st = getSt(r.id);
          const msg = buildMessage(r, state[r.id]?.customMsg);
          const isEditing = editingId === r.id;

          return (
            <article key={r.id} className={`disp-card is-${st}`}>
              <div className="disp-card-main">
                <div className="disp-meta">
                  <strong className="disp-name">{r.marca}</strong>
                  <span className="disp-tag is-tpl">{r.tpl}</span>
                  <span className="disp-tag">{r.cat}</span>
                  {r.wa && <span className="disp-tag is-wa">WA: {r.tel}</span>}
                  {r.ig && <span className="disp-tag is-ig">@{r.ig}</span>}
                  {r.email && <span className="disp-tag is-mail">Tiene correo</span>}
                </div>
                <p className="disp-sub">
                  {r.prio} · {r.ciudad} · {r.paquete}
                </p>

                {isEditing ? (
                  <>
                    <textarea
                      className="disp-textarea"
                      value={msg}
                      onChange={e => updateCustomMsg(r.id, e.target.value)}
                    />
                    <button type="button" className="disp-link-btn" onClick={() => setEditingId(null)}>
                      ▲ Cerrar editor (se guarda solo)
                    </button>
                  </>
                ) : (
                  <>
                    <div className="disp-preview" onClick={() => setEditingId(r.id)} title="Clic para ver completo o editar">
                      {msg}
                    </div>
                    <button type="button" className="disp-link-btn" onClick={() => setEditingId(r.id)}>
                      ▼ Ver completo / editar texto
                    </button>
                  </>
                )}

                {(st === 'sent' || st === 'replied') && (
                  <div className="disp-replies">
                    <button type="button" onClick={async () => { await copyClipboard(buildQuickReply(r, 'dossier')); showToast(`Dossier copiado para ${r.marca}.`); }}>
                      Copiar: Dossier PDF
                    </button>
                    <button type="button" onClick={async () => { await copyClipboard(buildQuickReply(r, 'followup')); showToast(`Seguimiento copiado para ${r.marca}.`); }}>
                      Copiar: Seguimiento
                    </button>
                    <button type="button" onClick={async () => { await copyClipboard(buildQuickReply(r, 'intercambio')); showToast(`Intercambio copiado para ${r.marca}.`); }}>
                      Copiar: Intercambio
                    </button>
                    <button type="button" onClick={async () => { await copyClipboard(buildQuickReply(r, 'cierre')); showToast(`Cierre + Logo copiado para ${r.marca}.`); }}>
                      Copiar: Pedir logo
                    </button>
                  </div>
                )}
              </div>

              <div className="disp-actions">
                {r.wa && (
                  <button type="button" className="disp-fire is-wa" onClick={() => fireWA(r)}>
                    <MessageCircle size={16} /> Abrir WhatsApp
                  </button>
                )}
                {r.ig ? (
                  <button type="button" className="disp-fire is-ig" onClick={() => fireIG(r)}>
                    <Zap size={16} /> Copiar + Abrir @{r.ig}
                  </button>
                ) : (
                  !r.wa && (
                    <button type="button" className="disp-fire is-search" onClick={() => fireIG(r)}>
                      <Search size={15} /> Copiar + Buscar IG
                    </button>
                  )
                )}

                <div className="disp-mini-row">
                  <button
                    type="button"
                    className="disp-mini"
                    onClick={async () => {
                      await copyClipboard(msg);
                      showToast(`Mensaje copiado para ${r.marca}.`);
                    }}
                  >
                    <Copy size={13} /> Copiar
                  </button>
                  <button
                    type="button"
                    className="disp-mini is-ok"
                    onClick={() => updateStatus(r.id, st === 'replied' ? 'sent' : 'replied')}
                  >
                    <Check size={13} /> {st === 'replied' ? 'Resp.' : 'Respondió'}
                  </button>
                  <button
                    type="button"
                    className="disp-mini is-bad"
                    onClick={() => updateStatus(r.id, st === 'skip' ? 'pending' : 'skip')}
                  >
                    <X size={13} /> {st === 'skip' ? 'Rest.' : 'Saltar'}
                  </button>
                </div>

                {st === 'sent' && (
                  <button type="button" className="disp-mini" onClick={() => updateStatus(r.id, 'pending')}>
                    ↩ Volver a pendiente
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length > limit && (
        <div className="disp-more">
          <button type="button" className="mail-btn" onClick={() => setLimit(v => v + 50)}>
            Mostrar 50 más ({filtered.length - limit} restantes)
          </button>
        </div>
      )}

      {toastMsg && (
        <div className="disp-toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

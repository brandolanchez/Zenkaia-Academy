'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { BIB_RANGES, SPOTS_PER_CATEGORY, formatBib, type Category } from '@/lib/endurance/spots';
import { registerAthlete, updateAthlete, deleteAthlete } from './actions';

export type AthleteRow = {
  id: string;
  edition: number;
  category: Category;
  bib_number: number;
  full_name: string;
  cedula: string | null;
  phone: string | null;
  instagram: string | null;
  club: string | null;
  payment_ref: string | null;
  notes: string | null;
  created_at: string;
};

const EMPTY_FORM = {
  category: 'elite' as Category,
  full_name: '',
  cedula: '',
  phone: '',
  instagram: '',
  club: '',
  payment_ref: '',
  notes: '',
};

function nextFreeBib(athletes: AthleteRow[], cat: Category): number | null {
  const { from, to } = BIB_RANGES[cat];
  const used = new Set(athletes.filter(a => a.category === cat).map(a => a.bib_number));
  for (let n = from; n <= to; n++) {
    if (!used.has(n)) return n;
  }
  return null;
}

export default function AthletesRegistry({ initialAthletes }: { initialAthletes: AthleteRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState(EMPTY_FORM);
  const [filterCat, setFilterCat] = useState<'all' | Category>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    full_name: '',
    cedula: '',
    phone: '',
    instagram: '',
    club: '',
    payment_ref: '',
    notes: '',
  });

  const eliteCount = initialAthletes.filter(a => a.category === 'elite').length;
  const juniorCount = initialAthletes.filter(a => a.category === 'junior').length;
  const eliteLeft = Math.max(SPOTS_PER_CATEGORY - eliteCount, 0);
  const juniorLeft = Math.max(SPOTS_PER_CATEGORY - juniorCount, 0);

  const nextElite = nextFreeBib(initialAthletes, 'elite');
  const nextJunior = nextFreeBib(initialAthletes, 'junior');
  const nextForSelected = form.category === 'elite' ? nextElite : nextJunior;

  const filtered = initialAthletes.filter(a => {
    if (filterCat !== 'all' && a.category !== filterCat) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      formatBib(a.bib_number).includes(q) ||
      a.full_name.toLowerCase().includes(q) ||
      (a.cedula || '').toLowerCase().includes(q) ||
      (a.club || '').toLowerCase().includes(q) ||
      (a.instagram || '').toLowerCase().includes(q) ||
      (a.payment_ref || '').toLowerCase().includes(q)
    );
  });

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        const created = await registerAthlete(form);
        setForm(f => ({ ...EMPTY_FORM, category: f.category }));
        setNotice(`Atleta registrado con dorsal #${formatBib(created.bib_number)} en ${BIB_RANGES[created.category as Category].label}.`);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo registrar.');
      }
    });
  }

  function startEdit(a: AthleteRow) {
    setEditingId(a.id);
    setEditDraft({
      full_name: a.full_name,
      cedula: a.cedula || '',
      phone: a.phone || '',
      instagram: a.instagram || '',
      club: a.club || '',
      payment_ref: a.payment_ref || '',
      notes: a.notes || '',
    });
    setError(null);
    setNotice(null);
  }

  function saveEdit(id: string) {
    setError(null);
    startTransition(async () => {
      try {
        await updateAthlete(id, editDraft);
        setEditingId(null);
        setNotice('Datos del atleta actualizados.');
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo actualizar.');
      }
    });
  }

  function handleDelete(a: AthleteRow) {
    if (!window.confirm(`¿Eliminar a ${a.full_name} (Dorsal #${formatBib(a.bib_number)})? Su dorsal quedará libre y el contador volverá a subir +1.`)) {
      return;
    }
    setError(null);
    setNotice(null);
    startTransition(async () => {
      try {
        await deleteAthlete(a.id);
        setNotice(`Dorsal #${formatBib(a.bib_number)} liberado.`);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo eliminar.');
      }
    });
  }

  function exportCsv() {
    const header = ['Dorsal', 'Categoria', 'Nombre', 'Cedula', 'Telefono', 'Instagram', 'Club', 'Ref_Pago', 'Notas'];
    const escape = (v: string | number | null) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = initialAthletes.map(a => [
      formatBib(a.bib_number),
      BIB_RANGES[a.category].label,
      a.full_name,
      a.cedula,
      a.phone,
      a.instagram,
      a.club,
      a.payment_ref,
      a.notes,
    ].map(escape).join(','));
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'endurance-3ed-atletas.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Contadores en vivo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1rem' }}>
        <div className="atl-card">
          <div className="atl-stat-top">
            <span className="atl-badge atl-badge-elite">Élite · Dorsales 01–20</span>
            <span className="atl-muted">{eliteCount} / {SPOTS_PER_CATEGORY}</span>
          </div>
          <div className="atl-big-num">{eliteLeft} <span className="atl-big-sub">cupos disponibles</span></div>
          <div className="atl-bar"><span style={{ width: `${(eliteCount / SPOTS_PER_CATEGORY) * 100}%`, background: '#e25a2a' }} /></div>
          <div className="atl-foot">{nextElite ? `Próximo dorsal: #${formatBib(nextElite)}` : 'Categoría llena (20/20)'}</div>
        </div>

        <div className="atl-card">
          <div className="atl-stat-top">
            <span className="atl-badge atl-badge-junior">Alfa Junior · Dorsales 21–40</span>
            <span className="atl-muted">{juniorCount} / {SPOTS_PER_CATEGORY}</span>
          </div>
          <div className="atl-big-num">{juniorLeft} <span className="atl-big-sub">cupos disponibles</span></div>
          <div className="atl-bar"><span style={{ width: `${(juniorCount / SPOTS_PER_CATEGORY) * 100}%`, background: '#38bdf8' }} /></div>
          <div className="atl-foot">{nextJunior ? `Próximo dorsal: #${formatBib(nextJunior)}` : 'Categoría llena (20/20)'}</div>
        </div>

        <div className="atl-card">
          <div className="atl-stat-top">
            <span className="atl-badge atl-badge-neutral">Total competencia</span>
            <span className="atl-muted">{eliteCount + juniorCount} / {SPOTS_PER_CATEGORY * 2}</span>
          </div>
          <div className="atl-big-num">{eliteLeft + juniorLeft} <span className="atl-big-sub">cupos totales restantes</span></div>
          <div className="atl-bar"><span style={{ width: `${((eliteCount + juniorCount) / (SPOTS_PER_CATEGORY * 2)) * 100}%`, background: '#22c55e' }} /></div>
          <div className="atl-foot">Sincronizado en vivo con endurance.fortisworkout.org</div>
        </div>
      </div>

      {error && <div className="atl-alert atl-alert-err">{error}</div>}
      {notice && <div className="atl-alert atl-alert-ok">{notice}</div>}

      {/* Formulario de registro */}
      <section className="atl-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#fff' }}>Registrar atleta confirmado</h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Al guardar, se asigna el dorsal automáticamente y se descuenta 1 cupo en la web del evento.
            </p>
          </div>
          <span className="atl-next-pill">
            {nextForSelected ? `Dorsal a asignar: #${formatBib(nextForSelected)}` : 'Sin cupos en esta categoría'}
          </span>
        </div>

        <form onSubmit={handleRegister} className="atl-form-grid">
          <label className="atl-field">
            <span>Categoría *</span>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value as Category })}
            >
              <option value="elite">Élite (01–20) · quedan {eliteLeft}</option>
              <option value="junior">Alfa Junior (21–40) · quedan {juniorLeft}</option>
            </select>
          </label>

          <label className="atl-field">
            <span>Nombre completo *</span>
            <input
              required
              placeholder="Ej. Sebastián Briceño"
              value={form.full_name}
              onChange={e => setForm({ ...form, full_name: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Cédula</span>
            <input
              placeholder="Ej. V-28.123.456"
              value={form.cedula}
              onChange={e => setForm({ ...form, cedula: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Teléfono / WhatsApp</span>
            <input
              placeholder="Ej. 0412-000-0000"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Instagram</span>
            <input
              placeholder="Ej. @atleta"
              value={form.instagram}
              onChange={e => setForm({ ...form, instagram: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Club / Procedencia</span>
            <input
              placeholder="Ej. Fortis Workout / Independiente"
              value={form.club}
              onChange={e => setForm({ ...form, club: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Ref. de pago</span>
            <input
              placeholder="Pago Móvil / Binance / Efectivo"
              value={form.payment_ref}
              onChange={e => setForm({ ...form, payment_ref: e.target.value })}
            />
          </label>

          <label className="atl-field">
            <span>Notas (lesión, menor de edad, etc.)</span>
            <input
              placeholder="Opcional"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
            />
          </label>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
            <button
              type="submit"
              disabled={isPending || nextForSelected === null}
              className="atl-btn-primary"
            >
              {isPending ? 'Guardando...' : nextForSelected ? `Registrar con dorsal #${formatBib(nextForSelected)}` : 'Categoría llena'}
            </button>
          </div>
        </form>
      </section>

      {/* Listado de inscritos */}
      <section className="atl-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {(['all', 'elite', 'junior'] as const).map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={filterCat === cat ? 'atl-tab atl-tab-on' : 'atl-tab'}
              >
                {cat === 'all' ? `Todos (${initialAthletes.length})` : cat === 'elite' ? `Élite (${eliteCount})` : `Alfa Junior (${juniorCount})`}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="search"
              placeholder="Buscar dorsal, nombre, cédula o club..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="atl-search"
            />
            <button
              type="button"
              onClick={exportCsv}
              disabled={initialAthletes.length === 0}
              className="atl-btn-ghost"
            >
              Exportar CSV
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: '1rem 0' }}>
            {initialAthletes.length === 0
              ? 'Todavía no hay atletas registrados en la base de datos. Registra el primero arriba para empezar a descontar los cupos.'
              : 'Ningún atleta coincide con el filtro.'}
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="atl-table">
              <thead>
                <tr>
                  <th>Dorsal</th>
                  <th>Categoría</th>
                  <th>Atleta</th>
                  <th>Cédula / Tel.</th>
                  <th>Club / IG</th>
                  <th>Pago / Notas</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => {
                  const isEd = editingId === a.id;
                  return (
                    <tr key={a.id}>
                      <td>
                        <span className="atl-bib">#{formatBib(a.bib_number)}</span>
                      </td>
                      <td>
                        <span className={`atl-badge ${a.category === 'elite' ? 'atl-badge-elite' : 'atl-badge-junior'}`}>
                          {BIB_RANGES[a.category].label}
                        </span>
                      </td>
                      <td>
                        {isEd ? (
                          <input
                            className="atl-inline-in"
                            value={editDraft.full_name}
                            onChange={e => setEditDraft({ ...editDraft, full_name: e.target.value })}
                          />
                        ) : (
                          <strong style={{ color: '#fff' }}>{a.full_name}</strong>
                        )}
                      </td>
                      <td>
                        {isEd ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <input className="atl-inline-in" placeholder="Cédula" value={editDraft.cedula} onChange={e => setEditDraft({ ...editDraft, cedula: e.target.value })} />
                            <input className="atl-inline-in" placeholder="Teléfono" value={editDraft.phone} onChange={e => setEditDraft({ ...editDraft, phone: e.target.value })} />
                          </div>
                        ) : (
                          <div className="atl-cell-stack">
                            <span>{a.cedula || '—'}</span>
                            <span className="atl-muted">{a.phone || '—'}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        {isEd ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <input className="atl-inline-in" placeholder="Club" value={editDraft.club} onChange={e => setEditDraft({ ...editDraft, club: e.target.value })} />
                            <input className="atl-inline-in" placeholder="Instagram" value={editDraft.instagram} onChange={e => setEditDraft({ ...editDraft, instagram: e.target.value })} />
                          </div>
                        ) : (
                          <div className="atl-cell-stack">
                            <span>{a.club || '—'}</span>
                            <span className="atl-muted">{a.instagram || '—'}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        {isEd ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <input className="atl-inline-in" placeholder="Ref. pago" value={editDraft.payment_ref} onChange={e => setEditDraft({ ...editDraft, payment_ref: e.target.value })} />
                            <input className="atl-inline-in" placeholder="Notas" value={editDraft.notes} onChange={e => setEditDraft({ ...editDraft, notes: e.target.value })} />
                          </div>
                        ) : (
                          <div className="atl-cell-stack">
                            <span>{a.payment_ref || '—'}</span>
                            {a.notes && <span className="atl-muted">{a.notes}</span>}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        {isEd ? (
                          <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                            <button type="button" className="atl-act atl-act-ok" disabled={isPending} onClick={() => saveEdit(a.id)}>Guardar</button>
                            <button type="button" className="atl-act" onClick={() => setEditingId(null)}>Cancelar</button>
                          </div>
                        ) : (
                          <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                            <button type="button" className="atl-act" onClick={() => startEdit(a)}>Editar</button>
                            <button type="button" className="atl-act atl-act-del" disabled={isPending} onClick={() => handleDelete(a)}>Eliminar</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <style>{`
        .atl-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 1.25rem;
        }
        .atl-stat-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.65rem; }
        .atl-big-num { font-size: 2rem; font-weight: 800; color: #fff; line-height: 1.1; }
        .atl-big-sub { font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); }
        .atl-bar { height: 6px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; margin: 0.75rem 0 0.5rem; }
        .atl-bar > span { display: block; height: 100%; transition: width 0.25s ease; }
        .atl-foot { font-size: 0.8rem; color: var(--text-secondary); }
        .atl-muted { color: var(--text-secondary); font-size: 0.82rem; }
        .atl-badge { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.55rem; border-radius: 999px; letter-spacing: 0.02em; }
        .atl-badge-elite { background: rgba(226,90,42,0.18); color: #ff8c61; border: 1px solid rgba(226,90,42,0.4); }
        .atl-badge-junior { background: rgba(56,189,248,0.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.38); }
        .atl-badge-neutral { background: rgba(34,197,94,0.15); color: #86efac; border: 1px solid rgba(34,197,94,0.35); }
        .atl-next-pill { font-size: 0.85rem; font-weight: 700; color: #ff8c61; background: rgba(226,90,42,0.14); border: 1px solid rgba(226,90,42,0.35); padding: 0.35rem 0.75rem; border-radius: 6px; }
        .atl-alert { padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.9rem; font-weight: 600; }
        .atl-alert-err { background: rgba(239,68,68,0.14); border: 1px solid rgba(239,68,68,0.4); color: #fca5a5; }
        .atl-alert-ok { background: rgba(34,197,94,0.14); border: 1px solid rgba(34,197,94,0.4); color: #86efac; }
        .atl-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.85rem; }
        .atl-field { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.82rem; color: var(--text-secondary); }
        .atl-field input, .atl-field select, .atl-search, .atl-inline-in {
          background: rgba(0,0,0,0.35);
          border: 1px solid rgba(255,255,255,0.14);
          color: #fff;
          padding: 0.55rem 0.7rem;
          border-radius: 6px;
          font-size: 0.9rem;
        }
        .atl-search { min-width: 240px; }
        .atl-inline-in { padding: 0.35rem 0.5rem; font-size: 0.82rem; width: 100%; min-width: 110px; }
        .atl-btn-primary {
          background: #e25a2a;
          color: #fff;
          border: none;
          padding: 0.65rem 1.25rem;
          border-radius: 6px;
          font-weight: 700;
          cursor: pointer;
        }
        .atl-btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
        .atl-btn-ghost {
          background: transparent;
          color: #fff;
          border: 1px solid rgba(255,255,255,0.18);
          padding: 0.52rem 0.9rem;
          border-radius: 6px;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .atl-btn-ghost:disabled { opacity: 0.4; cursor: not-allowed; }
        .atl-tab {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.12);
          color: var(--text-secondary);
          padding: 0.4rem 0.85rem;
          border-radius: 6px;
          font-size: 0.85rem;
          cursor: pointer;
        }
        .atl-tab-on { background: rgba(255,255,255,0.1); color: #fff; border-color: rgba(255,255,255,0.28); font-weight: 700; }
        .atl-table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
        .atl-table th { text-align: left; padding: 0.65rem 0.6rem; border-bottom: 1px solid rgba(255,255,255,0.12); color: var(--text-secondary); font-weight: 600; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; }
        .atl-table td { padding: 0.7rem 0.6rem; border-bottom: 1px solid rgba(255,255,255,0.06); vertical-align: middle; }
        .atl-bib { font-family: monospace; font-size: 1rem; font-weight: 800; color: #fff; }
        .atl-cell-stack { display: flex; flex-direction: column; gap: 2px; }
        .atl-act { background: rgba(255,255,255,0.07); color: #fff; border: 1px solid rgba(255,255,255,0.14); padding: 0.3rem 0.6rem; border-radius: 5px; font-size: 0.78rem; cursor: pointer; }
        .atl-act-ok { background: rgba(34,197,94,0.2); border-color: rgba(34,197,94,0.45); color: #86efac; }
        .atl-act-del { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.35); color: #fca5a5; }
      `}</style>
    </div>
  );
}

import { createClient } from '@/lib/supabase/server';
import { ENDURANCE_EDITION } from '@/lib/endurance/spots';
import AthletesRegistry, { type AthleteRow } from './AthletesRegistry';

export const dynamic = 'force-dynamic';

export default async function AdminAtletasPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('endurance_athletes')
    .select('*')
    .eq('edition', ENDURANCE_EDITION)
    .order('bib_number', { ascending: true });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <header>
        <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#fff' }}>
          Registro de Atletas · Endurance 3.ª Edición
        </h1>
        <p style={{ margin: '0.35rem 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Élite (dorsales 01–20) y Alfa Junior (dorsales 21–40). Cada registro descuenta automáticamente el contador público en endurance.fortisworkout.org.
        </p>
      </header>

      {error ? (
        <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5' }}>
          No se pudo leer la tabla <code>endurance_athletes</code>: {error.message}. Ejecuta primero <code>supabase/endurance-atletas.sql</code> en Supabase.
        </div>
      ) : (
        <AthletesRegistry initialAthletes={(data || []) as AthleteRow[]} />
      )}
    </div>
  );
}

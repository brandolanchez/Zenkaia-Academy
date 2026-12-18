import { createClient } from '@supabase/supabase-js';

// Conteo de inscritos por categoría para la web pública del evento.
// Usa la función `endurance_spots` (solo devuelve números, nunca datos personales)
// con la clave pública, sin cookies, para que la página pueda cachearse.
export const ENDURANCE_EDITION = 3;
export const SPOTS_PER_CATEGORY = 20;

// Rangos de dorsales: Élite 01–20, Alfa Junior 21–40
export const BIB_RANGES = {
  elite: { from: 1, to: 20, label: 'Élite' },
  junior: { from: 21, to: 40, label: 'Alfa Junior' },
} as const;

export type Category = keyof typeof BIB_RANGES;
export type SpotCounts = { elite: number; junior: number };

export async function getRegisteredCounts(): Promise<SpotCounts> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { elite: 0, junior: 0 };
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.rpc('endurance_spots', { p_edition: ENDURANCE_EDITION });
    if (error || !data) return { elite: 0, junior: 0 };
    const row = Array.isArray(data) ? data[0] : data;
    return { elite: Number(row?.elite) || 0, junior: Number(row?.junior) || 0 };
  } catch {
    return { elite: 0, junior: 0 };
  }
}

export async function getSpotsLeft(): Promise<SpotCounts> {
  const sold = await getRegisteredCounts();
  return {
    elite: Math.max(SPOTS_PER_CATEGORY - sold.elite, 0),
    junior: Math.max(SPOTS_PER_CATEGORY - sold.junior, 0),
  };
}

export const formatBib = (n: number) => String(n).padStart(2, '0');

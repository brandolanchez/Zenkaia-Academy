'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { BIB_RANGES, ENDURANCE_EDITION, type Category } from '@/lib/endurance/spots';

export type AthleteInput = {
  category: Category;
  full_name: string;
  cedula?: string;
  phone?: string;
  club?: string;
  payment_ref?: string;
  notes?: string;
};

type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function clean(v?: string | null) {
  const s = (v || '').trim();
  return s.length > 0 ? s : null;
}

function friendlyDbError(msg: string) {
  if (msg.includes('endurance_cedula_unique')) {
    return 'Ya existe un atleta registrado con esa cédula en esta edición.';
  }
  if (msg.includes('endurance_bib_unique')) {
    return 'Ese dorsal acaba de ser ocupado por otro registro. Intenta de nuevo.';
  }
  if (msg.includes('row-level security') || msg.includes('No autorizado')) {
    return 'Tu sesión no tiene permisos de administrador. Recarga la página e inicia sesión de nuevo.';
  }
  return msg;
}

export async function registerAthlete(
  input: AthleteInput
): Promise<ActionResult<{ id: string; bib_number: number; category: Category }>> {
  try {
    const { supabase } = await requireAdmin();

    const fullName = (input.full_name || '').trim();
    if (fullName.length < 2) {
      return { ok: false, error: 'Escribe el nombre completo del atleta.' };
    }
    if (input.category !== 'elite' && input.category !== 'junior') {
      return { ok: false, error: 'Categoría inválida.' };
    }

    const { from, to, label } = BIB_RANGES[input.category];

    // Intentamos hasta 5 veces por si dos registros simultáneos toman el mismo dorsal
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: rows, error: selErr } = await supabase
        .from('endurance_athletes')
        .select('bib_number')
        .eq('edition', ENDURANCE_EDITION)
        .eq('category', input.category);

      if (selErr) {
        return { ok: false, error: friendlyDbError(selErr.message) };
      }

      const used = new Set((rows || []).map(r => Number(r.bib_number)));
      let bib: number | null = null;
      for (let n = from; n <= to; n++) {
        if (!used.has(n)) {
          bib = n;
          break;
        }
      }

      if (bib === null) {
        return { ok: false, error: `La categoría ${label} ya está llena (20 de 20).` };
      }

      const { data: inserted, error: insErr } = await supabase
        .from('endurance_athletes')
        .insert({
          edition: ENDURANCE_EDITION,
          category: input.category,
          bib_number: bib,
          full_name: fullName,
          cedula: clean(input.cedula),
          phone: clean(input.phone),
          club: clean(input.club),
          payment_ref: clean(input.payment_ref),
          notes: clean(input.notes),
        })
        .select('id, bib_number, category')
        .single();

      if (!insErr && inserted) {
        revalidatePath('/admin/atletas');
        revalidatePath('/endurance');
        return {
          ok: true,
          data: {
            id: inserted.id as string,
            bib_number: Number(inserted.bib_number),
            category: inserted.category as Category,
          },
        };
      }

      // Si hubo colisión de dorsal simultánea, reintentamos con el siguiente libre
      if (insErr && insErr.message.includes('endurance_bib_unique') && attempt < 4) {
        continue;
      }

      return { ok: false, error: friendlyDbError(insErr?.message || 'No se pudo guardar el atleta.') };
    }

    return { ok: false, error: 'No se pudo asignar un dorsal libre. Intenta de nuevo.' };
  } catch (err) {
    return {
      ok: false,
      error: friendlyDbError(err instanceof Error ? err.message : 'Error inesperado al registrar.'),
    };
  }
}

export async function updateAthlete(
  id: string,
  input: Omit<AthleteInput, 'category'>
): Promise<ActionResult<true>> {
  try {
    const { supabase } = await requireAdmin();

    const fullName = (input.full_name || '').trim();
    if (fullName.length < 2) {
      return { ok: false, error: 'El nombre completo no puede estar vacío.' };
    }

    const { error } = await supabase
      .from('endurance_athletes')
      .update({
        full_name: fullName,
        cedula: clean(input.cedula),
        phone: clean(input.phone),
        club: clean(input.club),
        payment_ref: clean(input.payment_ref),
        notes: clean(input.notes),
      })
      .eq('id', id);

    if (error) {
      return { ok: false, error: friendlyDbError(error.message) };
    }

    revalidatePath('/admin/atletas');
    revalidatePath('/endurance');
    return { ok: true, data: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyDbError(err instanceof Error ? err.message : 'No se pudo actualizar.'),
    };
  }
}

export async function deleteAthlete(id: string): Promise<ActionResult<true>> {
  try {
    const { supabase } = await requireAdmin();

    const { error } = await supabase
      .from('endurance_athletes')
      .delete()
      .eq('id', id);

    if (error) {
      return { ok: false, error: friendlyDbError(error.message) };
    }

    revalidatePath('/admin/atletas');
    revalidatePath('/endurance');
    return { ok: true, data: true };
  } catch (err) {
    return {
      ok: false,
      error: friendlyDbError(err instanceof Error ? err.message : 'No se pudo eliminar.'),
    };
  }
}

'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/requireAdmin';
import { ENDURANCE_EDITION, type Category } from '@/lib/endurance/spots';

export type AthleteInput = {
  category: Category;
  full_name: string;
  cedula?: string;
  phone?: string;
  instagram?: string;
  club?: string;
  payment_ref?: string;
  notes?: string;
};

function clean(v?: string | null) {
  const s = (v || '').trim();
  return s.length > 0 ? s : null;
}

export async function registerAthlete(input: AthleteInput) {
  const { supabase } = await requireAdmin();

  const fullName = (input.full_name || '').trim();
  if (fullName.length < 2) {
    throw new Error('Escribe el nombre completo del atleta.');
  }
  if (input.category !== 'elite' && input.category !== 'junior') {
    throw new Error('Categoría inválida.');
  }

  const { data, error } = await supabase.rpc('endurance_register_athlete', {
    p_category: input.category,
    p_full_name: fullName,
    p_cedula: clean(input.cedula),
    p_phone: clean(input.phone),
    p_instagram: clean(input.instagram),
    p_club: clean(input.club),
    p_payment_ref: clean(input.payment_ref),
    p_notes: clean(input.notes),
    p_edition: ENDURANCE_EDITION,
  });

  if (error) {
    if (error.message.includes('endurance_cedula_unique')) {
      throw new Error('Ya existe un atleta registrado con esa cédula en esta edición.');
    }
    throw new Error(error.message);
  }

  revalidatePath('/admin/atletas');
  revalidatePath('/endurance');
  return data;
}

export async function updateAthlete(id: string, input: Omit<AthleteInput, 'category'>) {
  const { supabase } = await requireAdmin();

  const fullName = (input.full_name || '').trim();
  if (fullName.length < 2) {
    throw new Error('El nombre completo no puede estar vacío.');
  }

  const { error } = await supabase
    .from('endurance_athletes')
    .update({
      full_name: fullName,
      cedula: clean(input.cedula),
      phone: clean(input.phone),
      instagram: clean(input.instagram),
      club: clean(input.club),
      payment_ref: clean(input.payment_ref),
      notes: clean(input.notes),
    })
    .eq('id', id);

  if (error) {
    if (error.message.includes('endurance_cedula_unique')) {
      throw new Error('Ya existe otro atleta con esa cédula.');
    }
    throw new Error(error.message);
  }

  revalidatePath('/admin/atletas');
  revalidatePath('/endurance');
  return { ok: true };
}

export async function deleteAthlete(id: string) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from('endurance_athletes')
    .delete()
    .eq('id', id);

  if (error) throw new Error(error.message);

  revalidatePath('/admin/atletas');
  revalidatePath('/endurance');
  return { ok: true };
}

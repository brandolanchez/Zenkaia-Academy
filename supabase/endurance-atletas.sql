-- =====================================================================
-- Registro de atletas · Endurance at the Limit (3.ª edición · 09 de enero)
-- Ejecutar UNA vez en Supabase > SQL Editor. Es idempotente.
--
-- Qué hace:
--   1) Crea la tabla `endurance_athletes` (solo admins pueden leerla o editarla).
--   2) Numeración automática de dorsales, sin choques ni duplicados:
--        Élite        -> dorsales 01 al 20
--        Alfa Junior  -> dorsales 21 al 40
--      Si borras un atleta, su dorsal queda libre y se reutiliza.
--   3) Bloquea inscripciones cuando una categoría llega a 20.
--   4) Expone SOLO el conteo público (`endurance_spots`) para la web del evento,
--      sin revelar nombres, cédulas ni teléfonos.
--
-- Los contadores arrancan en cero: registra en el panel a los que ya pagaron.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.endurance_athletes (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition      smallint NOT NULL DEFAULT 3,
  category     text NOT NULL CHECK (category IN ('elite', 'junior')),
  bib_number   smallint NOT NULL,
  full_name    text NOT NULL CHECK (length(trim(full_name)) > 1),
  cedula       text,
  phone        text,
  instagram    text,
  club         text,
  payment_ref  text,
  notes        text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid DEFAULT auth.uid(),
  CONSTRAINT endurance_bib_unique UNIQUE (edition, bib_number),
  CONSTRAINT endurance_bib_range CHECK (
    (category = 'elite'  AND bib_number BETWEEN 1 AND 20) OR
    (category = 'junior' AND bib_number BETWEEN 21 AND 40)
  )
);

-- Evita registrar dos veces a la misma cédula en la misma edición
CREATE UNIQUE INDEX IF NOT EXISTS endurance_cedula_unique
  ON public.endurance_athletes (edition, lower(regexp_replace(cedula, '[^0-9A-Za-z]', '', 'g')))
  WHERE cedula IS NOT NULL AND cedula <> '';

ALTER TABLE public.endurance_athletes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "endurance_athletes_admin_all" ON public.endurance_athletes;
CREATE POLICY "endurance_athletes_admin_all" ON public.endurance_athletes
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------
-- Registrar atleta: asigna el dorsal libre más bajo de su categoría.
-- Usa un candado por edición para que dos registros simultáneos no
-- reciban el mismo dorsal.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.endurance_register_athlete(
  p_category    text,
  p_full_name   text,
  p_cedula      text DEFAULT NULL,
  p_phone       text DEFAULT NULL,
  p_instagram   text DEFAULT NULL,
  p_club        text DEFAULT NULL,
  p_payment_ref text DEFAULT NULL,
  p_notes       text DEFAULT NULL,
  p_edition     smallint DEFAULT 3
)
RETURNS public.endurance_athletes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_first smallint;
  v_last  smallint;
  v_bib   smallint;
  v_row   public.endurance_athletes;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  IF p_category NOT IN ('elite', 'junior') THEN
    RAISE EXCEPTION 'Categoría inválida.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('endurance_bib_' || p_edition));

  IF p_category = 'elite' THEN v_first := 1;  v_last := 20;
  ELSE                         v_first := 21; v_last := 40;
  END IF;

  SELECT n::smallint INTO v_bib
  FROM generate_series(v_first, v_last) AS n
  WHERE NOT EXISTS (
    SELECT 1 FROM public.endurance_athletes a
    WHERE a.edition = p_edition AND a.bib_number = n
  )
  ORDER BY n
  LIMIT 1;

  IF v_bib IS NULL THEN
    RAISE EXCEPTION 'La categoría % ya está llena (20 de 20).',
      CASE WHEN p_category = 'elite' THEN 'Élite' ELSE 'Alfa Junior' END;
  END IF;

  INSERT INTO public.endurance_athletes
    (edition, category, bib_number, full_name, cedula, phone, instagram, club, payment_ref, notes)
  VALUES
    (p_edition, p_category, v_bib, trim(p_full_name),
     NULLIF(trim(p_cedula), ''), NULLIF(trim(p_phone), ''), NULLIF(trim(p_instagram), ''),
     NULLIF(trim(p_club), ''), NULLIF(trim(p_payment_ref), ''), NULLIF(trim(p_notes), ''))
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.endurance_register_athlete(text, text, text, text, text, text, text, text, smallint) FROM public;
GRANT EXECUTE ON FUNCTION public.endurance_register_athlete(text, text, text, text, text, text, text, text, smallint) TO authenticated;

-- ---------------------------------------------------------------------
-- Conteo público (solo números) para la web endurance.fortisworkout.org
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.endurance_spots(p_edition smallint DEFAULT 3)
RETURNS TABLE (elite integer, junior integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    count(*) FILTER (WHERE category = 'elite')::integer  AS elite,
    count(*) FILTER (WHERE category = 'junior')::integer AS junior
  FROM public.endurance_athletes
  WHERE edition = p_edition;
$$;

REVOKE ALL ON FUNCTION public.endurance_spots(smallint) FROM public;
GRANT EXECUTE ON FUNCTION public.endurance_spots(smallint) TO anon, authenticated;

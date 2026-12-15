-- =====================================================================
-- Propuesta Banplus · Endurance at the Limit (3.ª Edición · 09 de enero)
-- Ejecutar en Supabase > SQL Editor.
--
-- Qué hace:
--   1) Agrega soporte de adjuntos PDF reales (`attachments`) a `email_campaigns`.
--   2) Asegura el contacto `banpluscomunicaciones@banplus.com` con etiqueta `banplus`.
--   3) Crea la campaña "Propuesta Banplus" apuntando solo a `banplus`,
--      con `exclude_replied = false` (porque ya respondieron) y el Dossier PDF
--      adjuntado directamente (sin enlaces externos que bloquee el banco).
-- =====================================================================

-- 1) Columna de adjuntos para campañas
ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS attachments JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2) Asegurar contacto de Banplus con etiqueta exclusiva `banplus`
INSERT INTO public.email_contacts (email, name, company, tags, source)
VALUES (
  'banpluscomunicaciones@banplus.com',
  'Equipo de Comunicaciones Banplus',
  'Banplus Banco Universal',
  ARRAY['sponsor', 'maracaibo', 'marca', 'banplus']::text[],
  'respuesta-banplus'
)
ON CONFLICT (lower(email)) DO UPDATE SET
  company = 'Banplus Banco Universal',
  tags = (SELECT ARRAY(SELECT DISTINCT unnest(public.email_contacts.tags || ARRAY['banplus', 'sponsor', 'marca']::text[]))),
  updated_at = now();

-- 3) Reemplazar borrador previo de "Propuesta Banplus" si no se ha enviado
DELETE FROM public.email_campaigns c
WHERE c.name = 'Propuesta Banplus'
  AND c.status = 'draft'
  AND NOT EXISTS (SELECT 1 FROM public.email_sends s WHERE s.campaign_id = c.id);

-- 4) Crear campaña "Propuesta Banplus" con el Dossier PDF adjunto directamente
INSERT INTO public.email_campaigns (
  name,
  subject,
  preheader,
  audience_tag,
  sort_order,
  wait_days,
  template,
  exclude_replied,
  attachments,
  body
)
SELECT
  'Propuesta Banplus',
  'Propuesta de patrocinio (PDF adjunto) · Endurance at the Limit · 09 de enero',
  'Adjuntamos el dossier oficial de patrocinio de la 3.ª edición en Ecoland, Maracaibo.',
  'banplus',
  0,
  0,
  'marca',
  false,
  '[{"filename":"Dossier-Patrocinio-Endurance-at-the-Limit-2027.pdf","path":"https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf"}]'::jsonb,
  $body$Buenas tardes, estimado equipo de Comunicaciones de **Banplus Banco Universal**.

Muchas gracias por su pronta respuesta y disposición para evaluar nuestra solicitud. Tal como nos indicaron, **adjuntamos directamente a este correo el dossier oficial de patrocinio en formato PDF**, sin necesidad de abrir enlaces externos.

A modo de resumen ejecutivo para su proceso de validación:

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; +160 | asistentes]]

- **Evento:** Endurance at the Limit · 3.ª Edición (competencia formal de resistencia en calistenia del estado Zulia, organizada por Fortis Workout).
- **Fecha y sede confirmadas:** Sábado 09 de enero de 2027 en Ecoland (Hotel · Restaurante · Gym), Maracaibo.
- **Estándar institucional:** Dos categorías (Élite y Alfa Junior, desde los 15 años), tres rondas eliminatorias contra el reloj, reglamento oficial escrito, chequeo médico obligatorio y tres jueces por atleta.
- **Niveles de participación disponibles:** Patrocinador Principal (==$300==, cupo único con presencia central en backdrop, medallas, cobertura audiovisual y espacio de activación en sede), Patrocinio de Categoría (==$150==, entrega de premios en podio) y Aliado Oficial (==$50== o equivalente en aporte).

Quedo a entera disposición para suministrar cualquier documentación adicional, recaudos administrativos o coordinar una breve llamada de seguimiento a través de este correo o al teléfono **0412-613-4013**.

Saludos cordiales,$body$
WHERE NOT EXISTS (
  SELECT 1 FROM public.email_campaigns c WHERE c.name = 'Propuesta Banplus'
);

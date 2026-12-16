-- =====================================================================
-- Propuesta Nestlé Venezuela · Endurance at the Limit (3.ª Edición · 09 de enero)
-- Ejecutar en Supabase > SQL Editor.
--
-- IMPORTANTE: Hacer `git push` del repositorio Zenkai workout ANTES de
-- enviar la campaña, para que el PDF de la carta formal esté publicado en:
--   https://endurance.fortisworkout.org/docs/carta-formal-nestle-endurance-2027.pdf
--
-- Qué hace este script:
--   1) Asegura la columna `attachments` en `email_campaigns`.
--   2) Asegura el contacto `servicio.consumidor@ve.nestle.com` con etiqueta `nestle`.
--   3) Crea 1 sola campaña ("Propuesta Nestlé Venezuela") con AMBOS PDFs adjuntos:
--      - Carta Formal dirigida a Nestlé Venezuela, S.A. (con los 7 recaudos + firma)
--      - Dossier Oficial de Patrocinio Endurance at the Limit 2027
--      e incluye la referencia de hilo de Servicio al Consumidor (`thread::...`)
--      para que se vincule al ticket abierto en el CRM de Nestlé.
-- =====================================================================

-- 1) Asegurar columna de adjuntos PDF reales
ALTER TABLE public.email_campaigns
  ADD COLUMN IF NOT EXISTS attachments JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2) Asegurar contacto oficial de Nestlé Venezuela con etiqueta exclusiva `nestle`
INSERT INTO public.email_contacts (email, name, company, tags, source)
VALUES (
  'servicio.consumidor@ve.nestle.com',
  'Servicio al Consumidor Nestlé Venezuela',
  'Nestlé Venezuela, S.A.',
  ARRAY['sponsor', 'maracaibo', 'marca', 'nestle']::text[],
  'respuesta-nestle'
)
ON CONFLICT (lower(email)) DO UPDATE SET
  company = 'Nestlé Venezuela, S.A.',
  tags = (SELECT ARRAY(SELECT DISTINCT unnest(public.email_contacts.tags || ARRAY['nestle', 'sponsor', 'marca']::text[]))),
  updated_at = now();

-- 3) Reemplazar borrador previo si aún no se ha enviado
DELETE FROM public.email_campaigns c
WHERE c.name = 'Propuesta Nestlé Venezuela'
  AND c.status = 'draft'
  AND NOT EXISTS (SELECT 1 FROM public.email_sends s WHERE s.campaign_id = c.id);

-- 4) Crear campaña única con los 2 PDFs adjuntos (Carta Formal + Dossier)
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
  'Propuesta Nestlé Venezuela',
  'Re: Solicitud de patrocinio (Carta formal + Dossier PDF) · Endurance at the Limit · 09 de enero',
  'Adjuntamos la carta formal dirigida a Nestlé Venezuela, S.A. y el dossier oficial de la 3.ª edición en Maracaibo.',
  'nestle',
  0,
  0,
  'marca',
  false,
  '[
    {"filename":"Carta-Formal-Patrocinio-Nestle-Endurance-2027.pdf","path":"https://endurance.fortisworkout.org/docs/carta-formal-nestle-endurance-2027.pdf"},
    {"filename":"Dossier-Patrocinio-Endurance-at-the-Limit-2027.pdf","path":"https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf"}
  ]'::jsonb,
  $body$Buen día, estimado equipo de **Servicio al Consumidor de Nestlé Venezuela, S.A.**

Muchas gracias por su pronta respuesta y por indicarnos el procedimiento para canalizar nuestra solicitud de patrocinio.

Tal como nos solicitaron, **adjuntamos directamente a este correo dos documentos en formato PDF**:

1. **Carta Formal dirigida a Nestlé Venezuela, S.A. (RIF: J-00012926-6)**, con los 7 requisitos indicados y firma electrónica del responsable de la organización.
2. **Dossier Oficial de Patrocinio — Endurance at the Limit · 3.ª Edición**.

A modo de resumen rápido para derivar al área de Mercadeo / Relaciones Corporativas:

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; +160 | asistentes]]

- **Organización / Comunidad:** Fortis Workout (comunidad deportiva independiente en Maracaibo, estado Zulia, actualmente en proceso de formalización jurídica).
- **Iniciativa:** Endurance at the Limit · 3.ª Edición, competencia formal de resistencia en calistenia (categorías **Alfa Junior** desde 15 años y **Élite**), con reglamento oficial publicado, 3 jueces por atleta y chequeo médico preventivo obligatorio.
- **Apoyo solicitado (prioridad en producto):** Estación oficial de refrescamiento con **NESTEA®** para competidores, cuerpo arbitral y asistentes, y/o aporte de productos **SAVOY®** y **NESCAFÉ®** para kits de atletas, podio y zona técnica (dejando abierta cualquier activación de marca en sede según disponibilidad del portafolio).
- **Responsable:** Brando Lanchez (C.I. V-25.239.611) · Tel./WhatsApp **0412-613-4013** · **patrocinios@fortisworkout.org**.

Quedo a entera disposición para suministrar cualquier recaudo adicional o coordinar directamente con su equipo en la región Occidente.

Atentamente,

Ref. de caso: thread::Sm2JjWJcexCQAeDKVk-1OWc::$body$
WHERE NOT EXISTS (
  SELECT 1 FROM public.email_campaigns c WHERE c.name = 'Propuesta Nestlé Venezuela'
);

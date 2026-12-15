-- =====================================================================
-- Endurance at the Limit · 3.ª Edición (Sábado 09 de enero · Ecoland)
-- Reorganización de campañas + Inyección de 37 correos verificados de Maracaibo
--
-- Ejecutar en Supabase > SQL Editor.
-- Es 100% idempotente:
--   1) Actualiza solo campañas en borrador (nunca toca campañas ya enviadas).
--   2) Inserta o actualiza contactos sin duplicar y sin reactivar bajas.
--   3) Encadena la secuencia rápida ajustada al 09 de enero:
--        Día 0  → 1/4 según segmento (marca / comercio / fitness)
--        Día +3 → 2/4 Seguimiento (premios + trofeo + dossier)
--        Día +6 → 3/4 Productos o servicios (sin jerga "en especie")
--        Día +10 → 4/4 Cierre de logos para impresión
-- =====================================================================

-- 1) Asegurar columnas necesarias ---------------------------------------
ALTER TABLE public.email_campaigns ADD COLUMN IF NOT EXISTS after_campaigns UUID[] NOT NULL DEFAULT '{}';
ALTER TABLE public.email_campaigns ADD COLUMN IF NOT EXISTS wait_days INT NOT NULL DEFAULT 0;
ALTER TABLE public.email_campaigns ADD COLUMN IF NOT EXISTS template TEXT NOT NULL DEFAULT 'personal';

-- 2) Reemplazar borradores desactualizados (sin envíos previos) ---------
DELETE FROM public.email_campaigns c
WHERE c.status = 'draft'
  AND c.name IN (
    'Sponsors 1/3 · Presentación', 'Sponsors 2/3 · Seguimiento', 'Sponsors 3/3 · Último correo',
    'Sponsors 1/4 · Fitness', 'Sponsors 1/4 · Comercio local', 'Sponsors 1/4 · Marcas',
    'Institucional · Presentación',
    'Sponsors 2/4 · Seguimiento', 'Sponsors 3/4 · En especie', 'Sponsors 3/4 · Productos o servicios',
    'Sponsors 4/4 · Último correo', 'Sponsors 4/4 · Cierre de logos'
  )
  AND NOT EXISTS (SELECT 1 FROM public.email_sends s WHERE s.campaign_id = c.id);

-- 3) Insertar secuencia actualizada al 09 de enero en Ecoland -----------
INSERT INTO public.email_campaigns (name, subject, preheader, audience_tag, sort_order, wait_days, template, exclude_replied, body)
SELECT * FROM (VALUES
-- 1A · Marcas grandes / corporativas (tag: marca) -----------------------
(
  'Sponsors 1/4 · Marcas',
  'Propuesta de patrocinio: {empresa|su marca} en Endurance at the Limit (09 de enero)',
  'Sábado 09 de enero en Ecoland, Maracaibo · 3.ª edición · 40 atletas en tarima.',
  'marca', 1, 0, 'personal', true,
$b_marca$Buen día {nombre|},

Soy Brando Lanchez, organizador de **Endurance at the Limit**, la competencia de resistencia en calistenia del Zulia. El próximo **sábado 09 de enero** celebramos la 3.ª edición en **Ecoland, Maracaibo**, y estamos cerrando las marcas aliadas del evento.

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; 3 | jueces por atleta]]

El formato es claro y exigente: **tres rondas contra el reloj** (clasificatoria, segunda ronda de 10 y final de 3 atletas por categoría), con reglamento escrito, chequeo médico y tres jueces evaluando cada repetición.

Para **{empresa|su marca}** tenemos espacios concretos de visibilidad y activación:

- **Patrocinador principal · ==$300== (cupo único):** "Endurance at the Limit, presentado por {empresa|su marca}", logo principal en backdrop, medallas y contenido audiovisual, stand o activación en Ecoland y entrega del premio final.
- **Patrocinio de categoría · ==$150==:** la categoría Élite o Alfa Junior lleva el nombre de su marca y usted entrega los premios del podio.
- **Aliado oficial · ==$50==** *(en efectivo o en productos/servicios)*: presencia en backdrop, web oficial y menciones durante toda la jornada.

[[Ver dossier de patrocinio (PDF)|https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf]]

Si no es su área directa, agradecería mucho si puede reenviar este correo a **Gerencia de Mercadeo o Comunicaciones**. Si le interesa evaluarlo, basta con responder este correo o escribirme al [WhatsApp 0412-613-4013](https://wa.me/584126134013).$b_marca$
),
-- 1B · Comercio local Maracaibo (tag: comercio) -------------------------
(
  'Sponsors 1/4 · Comercio local',
  '{empresa|Su negocio} en Endurance at the Limit · 09 de enero en Ecoland',
  'Competencia de calistenia en Maracaibo con 40 atletas y público joven activo.',
  'comercio', 2, 0, 'personal', true,
$b_com$Hola {nombre|},

Soy Brando Lanchez, organizador de **Endurance at the Limit**. Este **sábado 09 de enero** realizamos la 3.ª edición en **Ecoland, Maracaibo**: 40 atletas en tarima (Élite y Alfa Junior), acompañantes, cobertura audiovisual y tres rondas contra el reloj.

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; $460 | en premios]]

Nos gustaría sumar a **{empresa|su negocio}** entre las pocas marcas locales que estarán presentes ese día:

- **Aliado oficial · ==$50==:** logo en el backdrop oficial y en la web, más menciones en vivo durante toda la jornada.
- **Alianza con productos o servicios:** aportes en bebidas, refrigerios, premios o servicios para atletas y jueces, con la misma visibilidad de aliado oficial.
- **Patrocinio de categoría · ==$150==:** tu marca da nombre a los premios de Élite o Alfa Junior y participa en la premiación en tarima.

[[Ver dossier de patrocinio (PDF)|https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf]]

Si te interesa ver cómo podemos integrarlo con {empresa|tu negocio}, responde este correo o escríbeme directo por [WhatsApp](https://wa.me/584126134013).$b_com$
),
-- 1C · Fitness, deporte y salud (tag: fitness) --------------------------
(
  'Sponsors 1/4 · Fitness',
  '{empresa|Su marca} frente al público deportivo de Maracaibo (09 de enero)',
  '3.ª edición de Endurance at the Limit en Ecoland, Maracaibo.',
  'fitness', 3, 0, 'personal', true,
$b_fit$Hola {nombre|},

Soy Brando Lanchez, organizador de **Endurance at the Limit**, la competencia de resistencia en calistenia del Zulia. El **sábado 09 de enero** celebramos la 3.ª edición en **Ecoland, Maracaibo**.

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; 3 | jueces por atleta]]

El público del evento es exactamente el perfil de **{empresa|su marca}**: atletas y jóvenes de Maracaibo que entrenan cada semana e invierten en salud, deporte y rendimiento.

Opciones disponibles para esta edición:

- **Patrocinio de categoría · ==$150==:** Élite o Alfa Junior lleva tu marca y entregas los premios en tarima.
- **Aliado oficial · ==$50==** *(en efectivo o en productos/servicios)*: logo en backdrop, web oficial y menciones del animador durante todas las rondas.
- **Aliado de premios o activación:** productos, evaluaciones o indumentaria para el podio con presencia en Ecoland.

[[Ver dossier de patrocinio (PDF)|https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf]]

Si quieren revisarlo con calma, respondan este correo o escríbanme directo al [WhatsApp 0412-613-4013](https://wa.me/584126134013).$b_fit$
),
-- 1D · Institucional (tag: institucion) ---------------------------------
(
  'Institucional · Presentación',
  'Invitación institucional: Endurance at the Limit · 09 de enero en Ecoland',
  'Competencia formal de calistenia en Maracaibo con reglamento, jueces y chequeo médico.',
  'institucion', 4, 0, 'marca', true,
$b_inst$Buen día {nombre|},

Le escribo en nombre del comité organizador de **Endurance at the Limit**, competencia de resistencia en calistenia del estado Zulia. El **sábado 09 de enero** celebramos nuestra 3.ª edición en **Ecoland, Maracaibo**, con 40 atletas en categorías Élite y Alfa Junior.

[[DATOS: 09 ENE | Ecoland, Mcbo ; 40 | atletas ; 3 | jueces por atleta]]

Es un evento con **reglamento oficial escrito, chequeo médico previo, tres jueces por atleta y código de conducta**, orientado a impulsar el deporte organizado en la región.

Nos gustaría explorar el respaldo de **{empresa|su institución}** en alguno de estos frentes:

- **Respaldo institucional** y presencia oficial durante la premiación
- **Apoyo logístico, hidratación o atención médica** para los atletas
- **Difusión** en sus canales de comunicación

[[Ver dossier oficial (PDF)|https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf]]

Si desean recibir un oficio formal o coordinar una reunión breve, basta con responder este correo.$b_inst$
),
-- 2/4 · Día +3: Seguimiento claro + Trofeo ------------------------------
(
  'Sponsors 2/4 · Seguimiento',
  'A dónde va el aporte en Endurance (09 de enero · Ecoland)',
  'Cada patrocinio respalda premios, medallas o atención a los atletas.',
  'sponsor', 5, 3, 'personal', true,
$b_seg2$Hola {nombre|},

Hace unos días te escribí sobre la 3.ª edición de **Endurance at the Limit** (sábado **09 de enero en Ecoland, Maracaibo**). Lo que más valoran las marcas al evaluar un patrocinio es saber con claridad qué respalda su aporte:

[[DATOS: $100 | 1.er lugar ; $80 | 2.º lugar ; $50 | 3.er lugar]]

Además, entregamos **medalla y trofeo oficial** en ambas categorías (Élite y Alfa Junior):

![Trofeo de primer lugar de Endurance at the Limit](https://endurance.fortisworkout.org/images/endurance/pop/email-trofeo.jpg)

Cada alianza respalda elementos concretos de la competencia:

- **Patrocinador principal (==$300==):** exclusividad de nombre, stand en Ecoland y protagonismo en toda la cobertura.
- **Patrocinio de categoría (==$150==):** los premios de Élite o Alfa Junior llevan el nombre de {empresa|su marca}.
- **Aliado oficial (==$50== o en productos/servicios):** logo en backdrop, web y menciones durante el evento.

[[Ver dossier actualizado (PDF)|https://endurance.fortisworkout.org/docs/endurance-dossier-patrocinio-2026.pdf]]

Si le hace sentido a **{empresa|tu marca}**, responde con la opción que prefieras y la coordinamos esta misma semana.$b_seg2$
),
-- 3/4 · Día +6: Productos o servicios (sin "en especie") ----------------
(
  'Sponsors 3/4 · Productos o servicios',
  'También pueden participar con productos o servicios de {empresa|su marca}',
  'Hidratación, refrigerios o premios con visibilidad oficial el 09 de enero.',
  'sponsor', 6, 3, 'personal', true,
$b_seg3$Hola {nombre|},

Sé que en diciembre muchos presupuestos de cierre de año ya están definidos. Por eso, para este **sábado 09 de enero en Ecoland, Maracaibo**, también abrimos la opción de participar aportando **productos o servicios** de {empresa|su marca}:

- **Hidratación o bebidas:** para los 40 atletas, jueces y equipo en tarima (así nos acompañó Nature en la edición pasada).
- **Refrigerios o alimentación:** para la jornada completa de competencia.
- **Productos, indumentaria o servicios:** para el podio y activaciones con el público.

Un aporte en productos o servicios equivalente a ==$50 o más== tiene **la misma visibilidad que un aliado oficial**: logo en el backdrop, presencia en [endurance.fortisworkout.org](https://endurance.fortisworkout.org) y menciones en vivo.

¿Hay algo que {empresa|su marca} pueda aportar para esta edición? Responde este correo con la idea y la armamos.$b_seg3$
),
-- 4/4 · Día +10: Cierre de logos para impresión -------------------------
(
  'Sponsors 4/4 · Cierre de logos',
  'Cierre de logos para el backdrop · Endurance 09 de enero',
  'Último aviso antes de mandar a imprimir el material oficial de la 3.ª edición.',
  'sponsor', 7, 4, 'personal', true,
$b_seg4$Hola {nombre|},

Te escribo un último correo sobre la 3.ª edición de **Endurance at the Limit** (**sábado 09 de enero en Ecoland, Maracaibo**). Así se ve parte del material oficial que estamos produciendo:

![Material oficial de Endurance at the Limit: franelas, credenciales, lanyard y pulsera](https://endurance.fortisworkout.org/images/endurance/pop/email-material.jpg)

En los próximos días mandamos a imprimir el backdrop oficial con las marcas confirmadas y cerramos la lista de aliados de esta edición.

Si **{empresa|su marca}** quiere sumarse, responde **"me interesa"** y coordinamos de inmediato. Si prefieren dejarlo para la próxima edición, igual gracias por el tiempo y la lectura.$b_seg4$
)
) AS v(name, subject, preheader, audience_tag, sort_order, wait_days, template, exclude_replied, body)
WHERE NOT EXISTS (SELECT 1 FROM public.email_campaigns c WHERE c.name = v.name);

-- 4) Encadenar la secuencia de seguimientos automáticamente -------------
UPDATE public.email_campaigns SET after_campaigns = (
  SELECT array_agg(id) FROM public.email_campaigns
  WHERE name IN ('Sponsors 1/4 · Marcas', 'Sponsors 1/4 · Comercio local', 'Sponsors 1/4 · Fitness')
) WHERE name = 'Sponsors 2/4 · Seguimiento' AND status = 'draft';

UPDATE public.email_campaigns SET after_campaigns = (
  SELECT array_agg(id) FROM public.email_campaigns WHERE name = 'Sponsors 2/4 · Seguimiento'
) WHERE name = 'Sponsors 3/4 · Productos o servicios' AND status = 'draft';

UPDATE public.email_campaigns SET after_campaigns = (
  SELECT array_agg(id) FROM public.email_campaigns WHERE name = 'Sponsors 3/4 · Productos o servicios'
) WHERE name = 'Sponsors 4/4 · Cierre de logos' AND status = 'draft';

-- 5) Inyectar los 37 correos verificados viables para Maracaibo / Zulia -
INSERT INTO public.email_contacts (email, name, company, tags, source)
VALUES
  ('katherin.urdaneta@sambil.com', 'Katherin Urdaneta', 'Centro Sambil Maracaibo', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('maria.silva@sambil.com', 'María Silva', 'Centro Sambil Maracaibo', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('info.csmb@sambil.com', NULL, 'Centro Sambil Maracaibo', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('mercadeo@mantex.com.ve', NULL, 'Metrosol Maracaibo', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('info@doralmall.com', NULL, 'Doral Center Mall', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('condominio@ccsanrafael.com', NULL, 'C.C. San Rafael', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('info@fulldata.com.ve', NULL, 'Fulldata', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('admin@networkspeed.com.ve', NULL, 'Network Speed', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('soporte@airtek.com.ve', NULL, 'Airtek', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('tudecandido@gmail.com', NULL, 'Tiendas De Cándido', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('info@cerveceriaregional.com', NULL, 'Cervecería Regional', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('infozic@zic.com.ve', NULL, 'Zulia Industrial Constructions (ZIC)', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('info@venmaca.com', NULL, 'Venmaca', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('ssmadrerafols@gmail.com', NULL, 'Sistema de Salud Madre Rafols', ARRAY['sponsor','maracaibo','fitness','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('talentohumano@gruposansimon.com', NULL, 'Grupo San Simón', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-1']::text[], 'maracaibo-verificado'),
  ('rsgroup2@rsoficial.com', NULL, 'RS21 / RS Performance', ARRAY['sponsor','maracaibo','fitness','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('gcomercial@duncan.com.ve', NULL, 'Acumuladores Duncan', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('contacto@locatelve.com', NULL, 'Locatel Venezuela', ARRAY['sponsor','maracaibo','fitness','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('atencion@multimax.com.ve', NULL, 'Multimax Store', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('contacto@arturos.com', NULL, 'Arturo''s', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('info@plumrose.com', NULL, 'Plumrose Venezuela', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('lacasanatulac@gmail.com', NULL, 'Natulac', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('info@chocolateselrey.com', NULL, 'Chocolates El Rey', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('contactocalox@calox.com', NULL, 'Calox International', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('infolabvargas@grupo-vargas.com', NULL, 'Laboratorios Vargas', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('servicio.consumidor@ve.nestle.com', NULL, 'Nestlé Venezuela', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('eventoshacienda@ronsantateresa.com', NULL, 'Ron Santa Teresa', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('atencionalcliente@zoom.red', NULL, 'Zoom Envíos', ARRAY['sponsor','maracaibo','comercio','mcbo-bloque-2']::text[], 'maracaibo-verificado'),
  ('banpluscomunicaciones@banplus.com', NULL, 'Banplus Banco Universal', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('atclient@banesco.com', NULL, 'Banesco Banco Universal', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('uac@bancaribe.com.ve', NULL, 'Bancaribe', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('atencionalcliente@bfc.com.ve', NULL, 'BFC Banco Fondo Común', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('atencionalcliente@100x100banco.com', NULL, '100% Banco', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('contigo@banescoseguros.com', NULL, 'Banesco Seguros', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('seguroscaracas@seguroscaracas.com', NULL, 'Seguros Caracas', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('atencionalcliente@hispana.com.ve', NULL, 'Hispana de Seguros', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado'),
  ('rclientes@toyota.com.ve', NULL, 'Toyota de Venezuela', ARRAY['sponsor','maracaibo','marca','mcbo-bloque-3']::text[], 'maracaibo-verificado')
ON CONFLICT (lower(email)) DO UPDATE SET
  name = COALESCE(NULLIF(EXCLUDED.name, ''), public.email_contacts.name),
  company = COALESCE(NULLIF(EXCLUDED.company, ''), public.email_contacts.company),
  tags = (SELECT ARRAY(SELECT DISTINCT unnest(public.email_contacts.tags || EXCLUDED.tags))),
  updated_at = now();

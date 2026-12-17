-- FIN-170 (punto 3): "uso real" de cada moto, con varias opciones por moto
-- (Trabajo/reparto, Primera moto, Bajo consumo, Ciudad, Carretera).
--
-- Mismo patrón que first_answer/show_price:
--   * la columna va en directus_system.cms_marketplace (donde se edita en Directus)
--   * y también en public.motorcycles (lo que leen el sitio y el builder);
--   * sync_cms_to_marketplace() la reenvía de una a la otra.
--
-- Orden para correrlo (SQL editor de Supabase, en una sola transacción):
--   0) ANTES: compara la función de la sección 3 contra la que está viva:
--        select pg_get_functiondef('public.sync_cms_to_marketplace()'::regprocedure);
--      Debe ser igual a sql/sync_cms_to_marketplace_add_first_answer_and_show_price.sql.
--      Si no lo es, no lo corras: la sección 3 la reemplaza completa.
--   1) Corre este archivo.
--   2) Reinicia CMS-Directus (o "Clear cache" en Settings) para que vea el campo nuevo.
--   3) Revisa que el rol del token del builder pueda leer `uses` en cms_marketplace/motorcycles
--      (si sus permisos de lectura listan campos uno por uno, agrégalo).
--   4) Corre sql/motorcycles_backfill_uses.sql (valores revisados por moto).

begin;

-- 1. Columnas ----------------------------------------------------------------
alter table directus_system.cms_marketplace add column if not exists uses jsonb not null default '[]'::jsonb;
alter table public.motorcycles             add column if not exists uses jsonb not null default '[]'::jsonb;

comment on column directus_system.cms_marketplace.uses is
  'FIN-170: usos de la moto (varios): Trabajo/reparto, Primera moto, Bajo consumo, Ciudad, Carretera. Filtro «Uso» del Inventario del builder.';
comment on column public.motorcycles.uses is
  'FIN-170: copia de cms_marketplace.uses (la llena sync_cms_to_marketplace).';

-- 2. Campo en Directus: casillas de opción múltiple -----------------------------
-- Para cada colección de Directus que exista (cms_marketplace, y motorcycles si también está
-- registrada; el builder lee la que diga DIRECTUS_MOTOS_COLLECTION).
insert into directus_system.directus_fields
  (collection, field, special, interface, options, display, display_options, readonly, hidden, width, note, required)
select c.collection, 'uses', 'cast-json', 'select-multiple-checkbox',
       '{"choices":[{"text":"Trabajo/reparto","value":"Trabajo/reparto"},{"text":"Primera moto","value":"Primera moto"},{"text":"Bajo consumo","value":"Bajo consumo"},{"text":"Ciudad","value":"Ciudad"},{"text":"Carretera","value":"Carretera"}]}'::json,
       'labels', null, c.collection <> 'cms_marketplace', false, 'full',
       'Para qué sirve la moto (puede tener varios). Es el filtro «Uso» del Inventario.', false
from directus_system.directus_collections c
where c.collection in ('cms_marketplace', 'motorcycles')
  and not exists (
    select 1 from directus_system.directus_fields f where f.collection = c.collection and f.field = 'uses'
  );

-- 3. Sync: igual a la versión actual + `uses` ----------------------------------
CREATE OR REPLACE FUNCTION public.sync_cms_to_marketplace()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  IF (TG_OP = 'DELETE') THEN
    UPDATE motorcycles SET published = false, updated_at = now() WHERE id = OLD.id;
    RETURN OLD;
  END IF;

  INSERT INTO motorcycles
    (id, brand, model, year, slug, price, promo_price, category, engine_cc, monthly_from,
     suggested_down_payment, short_description, priority_score, available_cities, tags, best_for,
     specs, published, updated_at, image_url, gallery_urls, purchase_url, card_price, finva_motorcycle_id,
     first_answer, show_price, uses)
  VALUES
    (NEW.id, NEW.brand, NEW.model, NEW.year, NEW.slug, NEW.price, NEW.promo_price, NEW.category, NEW.engine_cc, NEW.monthly_from,
     NEW.suggested_down_payment, NEW.short_description, NEW.priority_score, NEW.available_cities, NEW.tags, NEW.best_for,
     NEW.specs, NEW.published, now(), NEW.image_url, NEW.gallery_urls, NEW.purchase_url, NEW.card_price, NEW.finva_motorcycle_id,
     NEW.first_answer, NEW.show_price, NEW.uses)
  ON CONFLICT (id) DO UPDATE SET
    brand = EXCLUDED.brand, model = EXCLUDED.model, year = EXCLUDED.year, slug = EXCLUDED.slug,
    price = EXCLUDED.price, promo_price = EXCLUDED.promo_price, category = EXCLUDED.category,
    engine_cc = EXCLUDED.engine_cc, monthly_from = EXCLUDED.monthly_from,
    suggested_down_payment = EXCLUDED.suggested_down_payment, short_description = EXCLUDED.short_description,
    priority_score = EXCLUDED.priority_score, available_cities = EXCLUDED.available_cities,
    tags = EXCLUDED.tags, best_for = EXCLUDED.best_for, specs = EXCLUDED.specs,
    published = EXCLUDED.published, updated_at = now(), image_url = EXCLUDED.image_url,
    gallery_urls = EXCLUDED.gallery_urls, purchase_url = EXCLUDED.purchase_url,
    card_price = EXCLUDED.card_price, finva_motorcycle_id = EXCLUDED.finva_motorcycle_id,
    first_answer = EXCLUDED.first_answer, show_price = EXCLUDED.show_price, uses = EXCLUDED.uses;

  RETURN NEW;
END;
$function$;

commit;

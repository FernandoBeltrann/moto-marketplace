-- FIN-170: «Tipo» (category) corregido por Fer en fin170_usos_revision_1.xlsx (2-dic-2026).
-- Reduce los tipos a Ciudad, Deportiva, Doble propósito, Motoneta y Trabajo.
-- Correr DESPUÉS de sql/motorcycles_backfill_uses.sql. Se actualiza cms_marketplace; el trigger
-- trg_sync_cms_marketplace lo copia a motorcycles. Solo toca la columna category de 10 motos.
--
-- Pendiente de confirmar con Fer antes de correr:
--   * CFMOTO 450MT sigue como «Adventure» en su revisión, aunque la QJMOTOR SRT 550 SX pasó de
--     Adventure a «Doble propósito». Si también va a Doble propósito, descomentar la última línea.
--   * Dominar 400 TE y Pulsar NS400 Z quedan como «Ciudad», pero su único uso es «Carretera».

begin;

update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'bajaj-dominar-400-te-2026';  -- antes Touring
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'bajaj-pulsar-ns400-z-2026';  -- antes Deportiva
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'cfmoto-300nk-2026';          -- antes Deportiva
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'ktm-duke-200-2025';          -- antes Naked
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'ktm-duke-250-2025';          -- antes Naked
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'ktm-duke-390-2025';          -- antes Naked
update directus_system.cms_marketplace set category = 'Doble propósito' where id = 'qjmotor-srt-550-sx-2026';    -- antes Adventure
update directus_system.cms_marketplace set category = 'Motoneta'        where id = 'tvs-ntorq-125-re-2025';      -- antes Scooter
update directus_system.cms_marketplace set category = 'Ciudad'          where id = 'tvs-ronin-2026';             -- antes Scrambler
update directus_system.cms_marketplace set category = 'Motoneta'        where id = 'yamaha-nmax-2026';           -- antes Scooter
-- update directus_system.cms_marketplace set category = 'Doble propósito' where id = 'cfmoto-450mt-2025';  -- antes Adventure (por confirmar)

-- Revisión: los tipos que quedan entre las motos publicadas.
select category, count(*) from public.motorcycles where published group by category order by 2 desc;

commit;

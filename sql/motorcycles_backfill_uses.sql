-- FIN-170 (punto 3): usos iniciales por moto. Generado desde fin170_usos_revision.csv
-- (35 motos publicadas al 30-nov-2026). Correr DESPUÉS de sql/motorcycles_add_uses.sql.
-- Se actualiza cms_marketplace; el trigger trg_sync_cms_marketplace lo copia a motorcycles.
-- Solo toca la columna uses de esas 35 motos.

begin;

update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'bajaj-boxer-bm-150-2026';  -- Bajaj Boxer BM 150
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'bajaj-dominar-400-te-2026';  -- Bajaj Dominar 400 TE
update directus_system.cms_marketplace set uses = '["Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'bajaj-pulsar-n160-fi-abs-ug-2026';  -- Bajaj Pulsar N160 FI ABS UG
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'bajaj-pulsar-n250-fi-abs-ug-2026';  -- Bajaj Pulsar N250 FI ABS UG
update directus_system.cms_marketplace set uses = '["Primera moto", "Ciudad"]'::jsonb where id = 'bajaj-pulsar-ns-200-2026';  -- Bajaj Pulsar NS 200
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'bajaj-pulsar-ns400-z-2026';  -- Bajaj Pulsar NS400 Z
update directus_system.cms_marketplace set uses = '["Ciudad"]'::jsonb where id = 'cfmoto-300nk-2026';  -- CFMOTO 300NK
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'cfmoto-450mt-2025';  -- CFMOTO 450MT
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'cfmoto-450nk-2026';  -- CFMOTO 450NK
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'cfmoto-450sr-2025';  -- CFMOTO 450SR
update directus_system.cms_marketplace set uses = '["Primera moto", "Ciudad"]'::jsonb where id = 'ktm-duke-200-2025';  -- KTM Duke 200
update directus_system.cms_marketplace set uses = '["Ciudad"]'::jsonb where id = 'ktm-duke-250-2025';  -- KTM Duke 250
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'ktm-duke-390-2025';  -- KTM Duke 390
update directus_system.cms_marketplace set uses = '["Primera moto", "Ciudad"]'::jsonb where id = 'ktm-rc-200-2024';  -- KTM RC 200
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'qjmotor-srk-25-r-2026';  -- QJMOTOR SRK 25 R
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'qjmotor-srk-250-rs-2026';  -- QJMOTOR SRK 250 RS
update directus_system.cms_marketplace set uses = '["Ciudad"]'::jsonb where id = 'qjmotor-srk-300-s-2025';  -- QJMOTOR SRK 300 S
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'qjmotor-srk-600-2026';  -- QJMOTOR SRK 600
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'qjmotor-srt-550-sx-2026';  -- QJMOTOR SRT 550 SX
update directus_system.cms_marketplace set uses = '["Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'suzuki-gixxer-150-2026';  -- Suzuki Gixxer 150
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'suzuki-gixxer-250-abs-2026';  -- Suzuki Gixxer 250 ABS
update directus_system.cms_marketplace set uses = '["Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'suzuki-gixxer-sf-2026';  -- Suzuki Gixxer SF
update directus_system.cms_marketplace set uses = '["Primera moto", "Ciudad", "Carretera"]'::jsonb where id = 'suzuki-v-strom-160-2026';  -- Suzuki V-STROM 160
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'suzuki-v-strom-250sx-2025';  -- Suzuki V-STROM 250SX
update directus_system.cms_marketplace set uses = '["Carretera"]'::jsonb where id = 'tvs-apache-rr-310-2026';  -- TVS Apache RR 310
update directus_system.cms_marketplace set uses = '["Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'tvs-apache-rtr-160-4v-fi-2025';  -- TVS Apache RTR 160 4V FI
update directus_system.cms_marketplace set uses = '["Primera moto", "Ciudad"]'::jsonb where id = 'tvs-apache-rtr-200-4v-fi-2025';  -- TVS Apache RTR 200 4V FI
update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'tvs-ntorq-125-re-2025';  -- TVS Ntorq 125 RE
update directus_system.cms_marketplace set uses = '["Ciudad"]'::jsonb where id = 'tvs-ronin-2026';  -- TVS Ronin
update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'yamaha-fz-3-0-fi-2026';  -- Yamaha FZ 3.0 FI
update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'yamaha-fz-s-4-0-fi-abs-2026';  -- Yamaha FZ-S 4.0 FI ABS
update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'yamaha-fz-s-fi-2-0-2026';  -- Yamaha FZ-S FI 2.0
update directus_system.cms_marketplace set uses = '["Ciudad", "Carretera"]'::jsonb where id = 'yamaha-mt-03-2026';  -- Yamaha MT-03
update directus_system.cms_marketplace set uses = '["Primera moto", "Bajo consumo", "Ciudad"]'::jsonb where id = 'yamaha-nmax-2026';  -- Yamaha NMAX
update directus_system.cms_marketplace set uses = '["Trabajo/reparto", "Primera moto", "Bajo consumo", "Carretera"]'::jsonb where id = 'yamaha-xtz-150-2026';  -- Yamaha XTZ 150

-- Revisión: deben salir 35 filas con uses lleno en las dos tablas.
select count(*) filter (where jsonb_array_length(uses) > 0) as con_uso from directus_system.cms_marketplace where published;
select count(*) filter (where jsonb_array_length(uses) > 0) as con_uso from public.motorcycles where published;

commit;

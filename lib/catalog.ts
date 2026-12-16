import { cache } from 'react';
import { motorcycleSeed } from '@/data/motorcycle-seed';
import { createServiceSupabase } from '@/lib/supabase/server';
import { brandPath, modelPath, slugWithoutYear } from '@/lib/catalog-format';
import type { Motorcycle } from '@/types/motorcycle';

export type { Motorcycle } from '@/types/motorcycle';
export {
  formatMXN,
  brandPath,
  productPath,
  modelPath,
  motoHref,
  slugWithoutYear,
  cashPrice,
  cardChargedPrice,
  listPriceIfPromo,
  promoPercentSaved,
} from '@/lib/catalog-format';

function motorcyclesTable() {
  return process.env.SUPABASE_MOTORCYCLES_TABLE || 'motorcycles';
}

function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function seedCatalogSorted(): Motorcycle[] {
  return [...motorcycleSeed].sort((a, b) => b.priorityScore - a.priorityScore);
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v : String(v ?? '');
}

function asNumber(v: unknown): number {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => String(x));
}

function asSpecs(v: unknown): Record<string, string> {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, val]) => [k, String(val ?? '')])
    );
  }
  return {};
}

export function mapMotorcycleRow(row: Record<string, unknown>): Motorcycle {
  const rawList = asNumber(row.price);
  let promo: number | undefined;
  if (row.promo_price != null && row.promo_price !== '') {
    const n = asNumber(row.promo_price);
    if (n > 0 && n < rawList) promo = n;
  }
  return {
    id: asString(row.id),
    brand: asString(row.brand),
    model: asString(row.model),
    year: asNumber(row.year),
    slug: asString(row.slug),
    price: rawList,
    promoPrice: promo,
    category: asString(row.category),
    engineCc: asNumber(row.engine_cc),
    monthlyFrom: asNumber(row.monthly_from),
    suggestedDownPayment: asNumber(row.suggested_down_payment),
    availableCities: asStringArray(row.available_cities),
    tags: asStringArray(row.tags),
    shortDescription: asString(row.short_description),
    bestFor: asStringArray(row.best_for),
    specs: asSpecs(row.specs),
    priorityScore: asNumber(row.priority_score),
    imageUrl: row.image_url == null || row.image_url === '' ? null : asString(row.image_url),
    galleryUrls: asStringArray(row.gallery_urls),
    purchaseUrl:
      row.purchase_url == null || row.purchase_url === '' ? null : asString(row.purchase_url),
    cardPrice:
      row.card_price == null || row.card_price === ''
        ? null
        : (() => {
            const n = asNumber(row.card_price);
            return n > 0 ? n : null;
          })(),
    finvaMotorcycleId:
      row.finva_motorcycle_id == null || row.finva_motorcycle_id === ''
        ? null
        : (() => {
            const n = asNumber(row.finva_motorcycle_id);
            return Number.isFinite(n) && n > 0 ? n : null;
          })(),
    updatedAt: row.updated_at == null ? null : asString(row.updated_at),
    // `first_answer`/`show_price` no existen todavía en `motorcycles` — si la
    // columna no existe, `row.first_answer`/`row.show_price` vienen `undefined`
    // y esto degrada de forma segura (sin respuesta / precio oculto, el
    // comportamiento actual). Ver sql/motorcycles_add_first_answer_and_show_price.sql.
    firstAnswer:
      row.first_answer == null || row.first_answer === '' ? null : asString(row.first_answer),
    showPrice: row.show_price === true,
  };
}

/** Marca `isLatestYear: false` en las motos que tienen un año más nuevo publicado del mismo modelo. */
function markLatestYears(list: Motorcycle[]): Motorcycle[] {
  return list.map((m) => ({ ...m, isLatestYear: !newerModelYear(m, list) }));
}

/**
 * Catálogo publicado. Con `cache` (React), una misma petición lo lee de Supabase
 * una sola vez aunque lo pidan generateMetadata, la página, el footer y la
 * resolución de la URL del modelo.
 */
export const getMotorcycles = cache(async function getMotorcycles(): Promise<Motorcycle[]> {
  if (!supabaseConfigured()) {
    if (process.env.SKIP_DB_CATALOG === '1') {
      console.warn('[catalog] SKIP_DB_CATALOG=1: usando semilla local (sin Supabase).');
      return markLatestYears(seedCatalogSorted());
    }
    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        '[catalog] Sin NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY: usando semilla local en desarrollo.'
      );
      return markLatestYears(seedCatalogSorted());
    }
    throw new Error(
      'Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY para leer el catálogo desde Supabase.'
    );
  }
  const supabase = createServiceSupabase();
  const { data, error } = await supabase
    .from(motorcyclesTable())
    .select('*')
    .eq('published', true)
    .order('priority_score', { ascending: false });
  if (error) throw error;
  return markLatestYears((data ?? []).map((row) => mapMotorcycleRow(row as Record<string, unknown>)));
});

export async function getMotorcycleByPath(urlBrand: string, slug: string): Promise<Motorcycle | undefined> {
  const list = await getMotorcycles();
  const norm = decodeURIComponent(urlBrand).toLowerCase();
  return list.find((m) => brandPath(m.brand) === norm && m.slug === slug);
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export type ModelPage = {
  /** La moto (año) que se muestra. */
  moto: Motorcycle;
  /** Todos los años publicados del modelo, del más nuevo al más viejo (para el selector de año). */
  group: Motorcycle[];
};

/**
 * Resuelve /motos/[marca]/[slug] con una URL por modelo, sin año (como Galgo):
 *
 * - `/motos/bajaj/boxer-bm-150` → la página del modelo con su año publicado más nuevo.
 * - `/motos/bajaj/boxer-bm-150-2026` (año publicado, pero hay uno más nuevo) → la
 *   página de ese año, con canonical a la del modelo (sirve al selector de año y a
 *   los anuncios que apuntan a ese año).
 * - URL con año del año más nuevo, o de un año que ya no está publicado →
 *   `redirectTo` la del modelo (308). Antes (FIN-189) cada año nuevo cambiaba la
 *   URL y lo que Google ya había posicionado se perdía.
 * - Nada publicado del modelo → `{}` (404).
 */
export async function resolveModelPage(
  urlBrand: string,
  slug: string
): Promise<{ page?: ModelPage; redirectTo?: string }> {
  const list = await getMotorcycles();
  const brand = safeDecode(urlBrand).toLowerCase();
  const wanted = safeDecode(slug).toLowerCase();
  const sameBrand = list.filter((m) => brandPath(m.brand) === brand);
  const groupOf = (base: string) =>
    sameBrand
      .filter((m) => slugWithoutYear(m.slug) === base)
      .sort((a, b) => b.year - a.year);

  const exact = sameBrand.find((m) => m.slug === wanted);
  if (exact) {
    const base = slugWithoutYear(exact.slug);
    const group = groupOf(base);
    if (base === exact.slug) return { page: { moto: exact, group } };
    if (group[0]?.id === exact.id) return { redirectTo: modelPath(exact) };
    return { page: { moto: exact, group } };
  }

  const group = groupOf(wanted);
  if (group.length > 0) return { page: { moto: group[0], group } };

  const base = slugWithoutYear(wanted);
  if (base !== wanted) {
    const current = groupOf(base)[0];
    if (current) return { redirectTo: modelPath(current) };
  }
  return {};
}

/**
 * Si la misma moto también está publicada con un año más nuevo (mismo slug salvo
 * el año, p. ej. `boxer-bm-150-2026` y `boxer-bm-150-2027`), devuelve la más nueva.
 * La versión vieja sale del sitemap, de las páginas de marca y de las
 * relacionadas; su URL con año queda como opción del selector de año.
 */
export function newerModelYear(moto: Motorcycle, list: Motorcycle[]): Motorcycle | undefined {
  const base = slugWithoutYear(moto.slug);
  if (base === moto.slug) return undefined;
  const brand = brandPath(moto.brand);
  return list
    .filter(
      (m) =>
        brandPath(m.brand) === brand &&
        m.slug !== moto.slug &&
        slugWithoutYear(m.slug) === base &&
        m.year > moto.year
    )
    .sort((a, b) => b.year - a.year)[0];
}

/** Motos publicadas de una marca (por su segmento de URL, ej. `cfmoto`), sin las versiones viejas duplicadas. */
export async function getMotorcyclesByBrand(urlBrand: string): Promise<Motorcycle[]> {
  const list = await getMotorcycles();
  const norm = safeDecode(urlBrand).toLowerCase();
  return list.filter((m) => brandPath(m.brand) === norm && m.isLatestYear !== false);
}

export async function getBrands(): Promise<string[]> {
  const list = await getMotorcycles();
  return Array.from(new Set(list.map((m) => m.brand))).sort();
}

let brandsMemo: { at: number; brands: string[] } | null = null;

/**
 * Marcas para enlaces de todo el sitio (footer). Se guardan 5 minutos en memoria
 * para no consultar Supabase en cada página dinámica (checkout, solicitudes).
 */
export async function getBrandsCached(ttlMs = 5 * 60_000): Promise<string[]> {
  if (brandsMemo && Date.now() - brandsMemo.at < ttlMs) return brandsMemo.brands;
  const brands = await getBrands();
  brandsMemo = { at: Date.now(), brands };
  return brands;
}

export async function getCategories(): Promise<string[]> {
  const list = await getMotorcycles();
  return Array.from(new Set(list.map((m) => m.category))).sort();
}

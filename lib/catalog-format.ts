import type { ApplyCreditMoto } from '@/components/ApplyCreditCta';
import type { Motorcycle } from '@/types/motorcycle';

export function formatMXN(value: number) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
}

/** Precio de contado que paga el cliente (promoción si `promoPrice` &lt; `price`). */
export function cashPrice(m: Pick<Motorcycle, 'price' | 'promoPrice'>): number {
  const p = m.promoPrice;
  if (p != null && p > 0 && p < m.price) return p;
  return m.price;
}

/**
 * Monto que se cobra cuando el pago es con tarjeta (incluye comisión MP).
 * Si `cardPrice` no está cargado en la base, hace fallback a `cashPrice`.
 */
export function cardChargedPrice(
  m: Pick<Motorcycle, 'price' | 'promoPrice' | 'cardPrice'>
): number {
  if (m.cardPrice != null && m.cardPrice > 0) return m.cardPrice;
  return cashPrice(m);
}

/** Precio de lista a tachar cuando hay promo válida; si no, `null`. */
export function listPriceIfPromo(m: Pick<Motorcycle, 'price' | 'promoPrice'>): number | null {
  const p = m.promoPrice;
  if (p != null && p > 0 && p < m.price) return m.price;
  return null;
}

export function promoPercentSaved(m: Pick<Motorcycle, 'price' | 'promoPrice'>): number | null {
  const antes = listPriceIfPromo(m);
  if (antes == null) return null;
  return Math.max(1, Math.round((1 - cashPrice(m) / antes) * 100));
}

export function brandPath(brand: string) {
  return brand.toLowerCase().replaceAll(' ', '-');
}

/** `ronin-2025` → `ronin`: el slug sin el año del modelo al final. */
export function slugWithoutYear(slug: string): string {
  return slug.replace(/-(19|20)\d{2}$/, '');
}

/**
 * URL con año (`/motos/bajaj/boxer-bm-150-2026`). Sigue funcionando para
 * anuncios y enlaces viejos, pero la página principal de cada modelo es
 * `modelPath`.
 */
export function productPath(m: Motorcycle) {
  return `/motos/${brandPath(m.brand)}/${m.slug}`;
}

/**
 * URL principal del modelo, sin año (`/motos/bajaj/boxer-bm-150`), como hace
 * Galgo: una sola página por modelo con selector de año. Así lo que Google ya
 * posicionó no se pierde cada vez que sale el año nuevo.
 */
export function modelPath(m: Pick<Motorcycle, 'brand' | 'slug'>) {
  return `/motos/${brandPath(m.brand)}/${slugWithoutYear(m.slug)}`;
}

/**
 * A dónde enlazar una moto en tarjetas y listas: la URL del modelo si es su año
 * más nuevo; si hay un año más nuevo publicado, su URL con año (para que la
 * tarjeta «2026» abra el 2026).
 */
export function motoHref(m: Motorcycle) {
  return m.isLatestYear === false ? productPath(m) : modelPath(m);
}

/** Datos mínimos de una moto para `ApplyCreditCta` (selector de marca/moto + modal de Finva). */
export function toApplyCreditMoto(m: Motorcycle): ApplyCreditMoto {
  return {
    id: m.id,
    brand: m.brand,
    model: m.model,
    year: m.year,
    slug: m.slug,
    price: cashPrice(m),
    suggestedDownPayment: m.suggestedDownPayment,
    finvaMotorcycleId: m.finvaMotorcycleId ?? null,
    purchaseUrl: m.purchaseUrl ?? null,
    imageUrl: m.imageUrl ?? null,
  };
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

type ModelUrlMoto = Pick<Motorcycle, 'id' | 'brand' | 'slug' | 'year'>;

/**
 * Lógica pura de /motos/[marca]/[slug] (ver `resolveModelPage` en lib/catalog.ts).
 * Vive aquí, sin Supabase ni React, para que `proxy.ts` decida la redirección 308
 * con la misma regla que la página.
 */
export function resolveModelUrl<M extends ModelUrlMoto>(
  list: M[],
  urlBrand: string,
  slug: string
): { page?: { moto: M; group: M[] }; redirectTo?: string } {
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

import type { MetadataRoute } from 'next';
import { brandPath, getMotorcycles, newerModelYear, productPath } from '@/lib/catalog';
import { getBlogPosts, blogPostPath, blogPostDate } from '@/lib/blog';
import type { Motorcycle } from '@/types/motorcycle';
import { site } from '@/lib/site';

/**
 * Sin esto Next genera el sitemap una sola vez en el build y los `lastmod` de las
 * fichas se quedan congelados hasta el siguiente deploy: si se edita una moto en
 * Directus, Google no se entera. Regenerarlo cada hora hace que el `updated_at`
 * real de cada moto (ver abajo) llegue de verdad al sitemap.
 */
export const revalidate = 3600;

/**
 * Páginas fijas, sin `lastmod`: con el sitemap regenerándose cada hora,
 * `new Date()` decía «cambió hace una hora» todo el tiempo y Google aprende a
 * ignorar un lastmod que nunca es real.
 */
const STATIC_PATHS = [
  '/',
  '/motos-a-credito',
  '/motoclick-es-confiable',
  '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick',
  '/blog',
  '/envio-garantia',
  '/aviso-de-privacidad',
];

function lastEdit(motos: Motorcycle[]): Date | undefined {
  const times = motos
    .map((m) => (m.updatedAt ? new Date(m.updatedAt).getTime() : NaN))
    .filter((t) => Number.isFinite(t));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const root = site.url.replace(/\/$/, '');
  const base = STATIC_PATHS.map((p) => ({ url: p === '/' ? `${root}/` : `${root}${p}` }));

  const list = await getMotorcycles();
  // Las versiones viejas de un modelo publicado también en un año más nuevo
  // tienen canonical a la nueva: no van en el sitemap.
  const current = list.filter((m) => !newerModelYear(m, list));

  const byBrand = new Map<string, Motorcycle[]>();
  for (const m of current) {
    const key = brandPath(m.brand);
    byBrand.set(key, [...(byBrand.get(key) ?? []), m]);
  }
  const brands = [...byBrand.entries()].map(([key, motos]) => ({
    url: `${root}/motos/${key}`,
    lastModified: lastEdit(motos),
  }));

  const products = current.map((m) => ({
    url: `${root}${productPath(m)}`,
    // Usa la fecha real de edición (`updated_at`, mantenida por el trigger de
    // sync de Directus) en vez de la hora del build — así Google ve cuándo
    // hay contenido realmente fresco.
    lastModified: m.updatedAt ? new Date(m.updatedAt) : undefined,
  }));

  const posts = await getBlogPosts();
  const blogEntries = posts.map((p) => ({
    url: `${root}${blogPostPath(p)}`,
    lastModified: new Date(blogPostDate(p)),
  }));

  return [...base, ...brands, ...products, ...blogEntries];
}

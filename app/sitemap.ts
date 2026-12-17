import type { MetadataRoute } from 'next';
import { brandPath, getMotorcycles, modelPath } from '@/lib/catalog';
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

  const byBrand = new Map<string, Motorcycle[]>();
  // Una URL por modelo (sin año); sus años publicados se agrupan para el lastmod.
  const byModel = new Map<string, Motorcycle[]>();
  for (const m of list) {
    const brand = brandPath(m.brand);
    byBrand.set(brand, [...(byBrand.get(brand) ?? []), m]);
    const model = modelPath(m);
    byModel.set(model, [...(byModel.get(model) ?? []), m]);
  }
  const brands = [...byBrand.entries()].map(([key, motos]) => ({
    url: `${root}/motos/${key}`,
    lastModified: lastEdit(motos),
  }));

  // Las URLs con año no van: los años viejos apuntan su canonical a la del modelo.
  const products = [...byModel.entries()].map(([path, motos]) => ({
    url: `${root}${path}`,
    // Fecha real de edición (`updated_at`, mantenida por el trigger de sync de
    // Directus) del año editado más recientemente, no la hora del build.
    lastModified: lastEdit(motos),
  }));

  const posts = await getBlogPosts();
  const blogEntries = posts.map((p) => ({
    url: `${root}${blogPostPath(p)}`,
    lastModified: new Date(blogPostDate(p)),
  }));

  return [...base, ...brands, ...products, ...blogEntries];
}

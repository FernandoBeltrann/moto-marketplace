import type { MetadataRoute } from 'next';
import { getMotorcycles, productPath } from '@/lib/catalog';
import { getBlogPosts, blogPostPath, blogPostDate } from '@/lib/blog';
import { site } from '@/lib/site';

/**
 * Sin esto Next genera el sitemap una sola vez en el build y los `lastmod` de las
 * fichas se quedan congelados hasta el siguiente deploy: si se edita una moto en
 * Directus, Google no se entera. Regenerarlo cada hora hace que el `updated_at`
 * real de cada moto (ver abajo) llegue de verdad al sitemap.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = [
    { url: site.url, lastModified: new Date() },
    { url: `${site.url}/motos-a-credito`, lastModified: new Date() },
    { url: `${site.url}/envio-garantia`, lastModified: new Date() },
    { url: `${site.url}/aviso-de-privacidad`, lastModified: new Date() },
    { url: `${site.url}/asi-funciona-comprar-tu-moto-a-credito-con-motoclick`, lastModified: new Date() },
    { url: `${site.url}/blog`, lastModified: new Date() },
  ];
  const list = await getMotorcycles();
  const products = list.map((m) => ({
    url: `${site.url}${productPath(m)}`,
    // Usa la fecha real de edición (`updated_at`, mantenida por el trigger de
    // sync de Directus) en vez de la hora del build — así Google ve cuándo
    // hay contenido realmente fresco.
    lastModified: m.updatedAt ? new Date(m.updatedAt) : new Date(),
  }));
  const posts = await getBlogPosts();
  const blogEntries = posts.map((p) => ({
    url: `${site.url}${blogPostPath(p)}`,
    lastModified: new Date(blogPostDate(p)),
  }));
  return [...base, ...products, ...blogEntries];
}

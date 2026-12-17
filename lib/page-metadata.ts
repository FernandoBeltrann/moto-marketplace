import type { Metadata } from 'next';
import { site } from '@/lib/site';

/**
 * Metadatos de una página fija: title, description, canonical y sus propias
 * etiquetas og:. Sin `openGraph` propio, Next hereda el del layout y la página
 * se comparte (y la leen Facebook, WhatsApp, Bing y ChatGPT) con el og:title
 * genérico de la marca y sin og:url. Mismo patrón que /motos-a-credito y
 * /motoclick-es-confiable.
 *
 * `title` va sin sufijo: la plantilla del layout le agrega « | {site.name}» en
 * el <title>, y aquí se lo agregamos al og:title.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${site.url.replace(/\/$/, '')}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      type: 'website',
      url,
      images: [{ url: site.logoPath }],
    },
  };
}

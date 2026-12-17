import { site } from '@/lib/site';

const CONTEXT = 'https://schema.org';

/**
 * Schema.org Organization + WebSite, inyectado una vez en el <head> (root
 * layout) — no por página, a diferencia de `Product` (ver product-jsonld.ts).
 *
 * Usa los valores ya existentes en `lib/site.ts`. Si más adelante estos
 * valores se vuelven editables desde Directus (colección `site_settings`),
 * solo hay que cambiar de dónde vienen `name`/`url`/`description`/`logo` —
 * esta función y su inyección en layout.tsx no cambian.
 */
export function buildOrganizationJsonLd(): Record<string, unknown> {
  const base = site.url.replace(/\/$/, '');
  return {
    '@context': CONTEXT,
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: site.brandName,
    alternateName: site.alternateNames,
    legalName: site.legal.name,
    url: base,
    logo: `${base}${site.logoPath}`,
    description: site.brandDescription,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.legal.streetAddress,
      addressLocality: site.legal.locality,
      addressRegion: site.legal.region,
      postalCode: site.legal.postalCode,
      addressCountry: site.legal.country,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phoneE164,
      contactType: 'customer service',
      areaServed: 'MX',
      availableLanguage: 'es',
    },
    sameAs: [site.social.facebook, site.social.instagram, site.social.tiktok],
  };
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  const base = site.url.replace(/\/$/, '');
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: site.brandName,
    alternateName: site.alternateNames,
    url: base,
    description: site.description,
  };
}

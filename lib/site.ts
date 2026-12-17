export const site = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || 'MotoClick',
  /** Texto del wordmark en nav y footer (ej. dominio). */
  logoText: process.env.NEXT_PUBLIC_LOGO_TEXT || 'motoclick.mx',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  /** Dígitos sin + para `wa.me`. En MX WhatsApp suele requerir 521 + 10 dígitos (móvil). */
  whatsapp: process.env.NEXT_PUBLIC_FINVA_WHATSAPP || '5215610420474',
  /** Texto visible del WhatsApp en nav u otros CTAs. */
  whatsappDisplay: '+52 56 1042 0474',
  description: 'Marketplace para encontrar motos nuevas, calcular mensualidad e iniciar compra con financiamiento.',
  /**
   * Si la moto no tiene `purchase_url` en Supabase, se usa esta URL (ej. portal Finva genérico).
   * Útil en local hasta que todas las filas tengan columna rellena.
   */
  defaultPurchaseUrl: process.env.NEXT_PUBLIC_DEFAULT_PURCHASE_URL?.trim() || null,
  /** Logo cuadrado (public/) usado como Schema.org Organization.logo y como imagen OG por defecto. */
  logoPath: '/logo-motoclick.png',
  /**
   * Nombre de la marca en los datos estructurados (Organization y WebSite) y en
   * /llms.txt. Es fijo, a diferencia de `name` (NEXT_PUBLIC_BRAND_NAME, que en
   * producción vale «MotoClick.mx» y da el sufijo de los títulos): así Google,
   * Bing y ChatGPT ven un solo nombre, y `alternateNames` junta las otras formas
   * en que aparece la marca (redes, logo, anuncios).
   */
  brandName: 'MotoClick',
  alternateNames: ['MotoClick.mx', 'Motoclick.mx', 'Motoclick'],
  /** Quiénes somos en una frase: Organization.description y el resumen de /llms.txt. */
  brandDescription:
    'MotoClick (motoclick.mx) es la plataforma de Finva para comprar motos nuevas a crédito en México: eliges tu moto, aplicas en línea y Finva te conecta con una financiera aliada, que es la que aprueba el crédito y define sus términos.',
  /**
   * Perfiles oficiales de marca — alimentan Organization.sameAs en el JSON-LD.
   * Revisados el 16 dic 2026: la página de Facebook es «Motoclick.MX» (ID
   * 1221344994389678, la de los anuncios), y Facebook, Instagram y TikTok tienen
   * la misma bio y enlazan a motoclick.mx. Solo perfiles de MotoClick: el TikTok
   * de Finva (@finvatecapp) le decía a Google que MotoClick era otra cuenta.
   */
  social: {
    facebook: 'https://www.facebook.com/motoclick',
    instagram: 'https://www.instagram.com/motoclick.mx/',
    tiktok: 'https://www.tiktok.com/@motoclick.mx',
  },
  /**
   * Empresa que opera el sitio: la misma razón social y domicilio del Aviso de
   * privacidad. Alimenta Organization (legalName/address) y la página
   * «¿MotoClick es confiable?».
   */
  legal: {
    name: 'Finvatecapp S.A. de C.V.',
    shortName: 'Finva',
    streetAddress: 'Blvd. Manuel Ávila Camacho 1920',
    locality: 'Naucalpan de Juárez',
    region: 'Estado de México',
    postalCode: '53100',
    country: 'MX',
  },
  /** Teléfono de atención (el mismo del WhatsApp), en formato internacional para schema.org. */
  phoneE164: '+525610420474',
};

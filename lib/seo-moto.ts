/**
 * SEO de las fichas de moto y de las páginas de marca (/motos/[marca]).
 *
 * Search Console (sep–dic 2026): las fichas salen en las posiciones 7–10 de
 * búsquedas de precio («boxer 150 precio», «450 nk precio», «n160 fi precio»)
 * con un CTR de 0.2–1.5 %, porque el title y la description no decían ni el
 * precio ni la mensualidad. Aquí se arman a partir de los datos del catálogo,
 * así que cambian solos cuando cambia el precio en Directus.
 *
 * Todo el texto sale de datos del catálogo o de lo que el sitio ya dice en
 * /motos-a-credito, «Así funciona» y «Envío y garantía»: no prometer nada
 * (tasas, aprobación, plazos) que no esté ahí.
 */
import type { FaqItem } from '@/components/FaqAccordion';
import type { Motorcycle } from '@/types/motorcycle';
import {
  brandPath,
  cashPrice,
  formatMXN,
  listPriceIfPromo,
  modelPath,
  motoHref,
} from '@/lib/catalog-format';
import { newerModelYear, slugWithoutYear } from '@/lib/catalog';
import { site } from '@/lib/site';

/** Misma respuesta que la FAQ de /motos-a-credito (no cambiar una sin la otra). */
export const BURO_ANSWER =
  'Sí, es posible. Un historial negativo en el buró no descarta automáticamente tu solicitud: evaluamos tu perfil completo y buscamos la financiera con mayor probabilidad de aprobarte. Si no calificas directamente, existe la opción de sumar un aval.';

/** Lo que dicen «Envío y garantía» y la fila de garantías de la ficha. */
const ENTREGA_ANSWER =
  'En Ciudad de México y área metropolitana el envío no tiene costo; en el resto de la República la moto se recoge en la agencia o en el punto acordado. Es una moto nueva, con factura original a tu nombre y la garantía de fabricante de la marca.';

const CATEGORY_PHRASE: Record<string, string> = {
  ciudad: 'moto de ciudad',
  trabajo: 'moto de trabajo',
  scooter: 'scooter',
  naked: 'naked',
  deportiva: 'deportiva',
  touring: 'moto touring',
  adventure: 'moto adventure',
  'doble propósito': 'moto doble propósito',
  scrambler: 'scrambler',
};

const CATEGORY_PLURAL: Record<string, string> = {
  ciudad: 'de ciudad',
  trabajo: 'de trabajo',
  scooter: 'scooters',
  naked: 'naked',
  deportiva: 'deportivas',
  touring: 'touring',
  adventure: 'adventure',
  'doble propósito': 'doble propósito',
  scrambler: 'scrambler',
};

/** «deportivas, naked y de ciudad». */
export function categoriesPhrase(categories: string[]): string {
  return joinEs(
    categories.map((c) => CATEGORY_PLURAL[c.trim().toLowerCase()] ?? c.trim().toLowerCase())
  );
}

export function motoName(m: Pick<Motorcycle, 'brand' | 'model' | 'year'>): string {
  return `${m.brand} ${m.model} ${m.year}`.trim();
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** «Naked de 249 cc», «Scooter de 113 cc», «Moto de trabajo de 145 cc». */
export function categoryPhrase(m: Pick<Motorcycle, 'category' | 'engineCc'>): string {
  const cat = CATEGORY_PHRASE[m.category.trim().toLowerCase()] ?? (m.category.trim().toLowerCase() || 'moto');
  return capitalize(m.engineCc > 0 ? `${cat} de ${m.engineCc} cc` : cat);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** «a, b y c». */
export function joinEs(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

/**
 * Title de la ficha (va como `absolute`, sin « | MotoClick.mx»). Primero nombre
 * y precio, que es lo que se busca; la mensualidad es lo que nos distingue.
 */
export function motoSeoTitle(m: Motorcycle): string {
  const name = motoName(m);
  const cash = cashPrice(m);
  if (cash > 0 && m.monthlyFrom > 0) {
    return `${name}: precio ${formatMXN(cash)} y a crédito desde ${formatMXN(m.monthlyFrom)}/mes`;
  }
  if (cash > 0) return `${name}: precio ${formatMXN(cash)} a crédito`;
  return `${name} a crédito`;
}

/** Meta description de la ficha: precio, mensualidad y enganche en los primeros ~150 caracteres. */
export function motoSeoDescription(m: Motorcycle): string {
  const name = motoName(m);
  const cash = cashPrice(m);
  const list = listPriceIfPromo(m);
  let first = `${name}: ${formatMXN(cash)} de contado`;
  if (list) first += ` (antes ${formatMXN(list)})`;
  if (m.monthlyFrom > 0) {
    first += ` o a crédito desde ${formatMXN(m.monthlyFrom)}/mes`;
    if (m.suggestedDownPayment > 0) first += ` con enganche de ${formatMXN(m.suggestedDownPayment)}`;
  }
  return `${first}. ${categoryPhrase(m)}. Aplica en línea y recibe respuesta en minutos.`;
}

/** Preguntas de la ficha, con datos de esa moto. Las respuestas pueden llevar <a> (se pintan como HTML). */
export function motoFaqs(m: Motorcycle): FaqItem[] {
  const name = motoName(m);
  const nameHtml = escapeHtml(name);
  const cash = cashPrice(m);
  const list = listPriceIfPromo(m);
  const faqs: FaqItem[] = [];

  let precio = `En MotoClick.mx la ${nameHtml} cuesta <strong>${formatMXN(cash)}</strong> de contado`;
  precio += list ? `, con descuento sobre su precio de lista de ${formatMXN(list)}.` : '.';
  if (m.monthlyFrom > 0) {
    precio += ` A crédito, la mensualidad estimada empieza en <strong>${formatMXN(m.monthlyFrom)} al mes</strong>.`;
  }
  faqs.push({ id: 'precio', question: `¿Cuánto cuesta la ${name}?`, answer: precio });

  if (m.monthlyFrom > 0) {
    faqs.push({
      id: 'mensualidad',
      question: `¿Cuánto se paga al mes por la ${name}?`,
      answer: `La mensualidad estimada empieza en ${formatMXN(m.monthlyFrom)}. Es una estimación: cambia según el precio final, el enganche, el plazo, tu perfil crediticio y la financiera que te apruebe. En esta página puedes calcularla con el enganche y el plazo que prefieras. El CAT también depende de la financiera: consulta el que publica cada una en <a href="/motos-a-credito#financieras">financieras aliadas</a>.`,
    });
  }

  if (m.suggestedDownPayment > 0 && cash > 0) {
    const pct = Math.round((m.suggestedDownPayment / cash) * 100);
    faqs.push({
      id: 'enganche',
      question: `¿Cuánto enganche necesito para la ${name}?`,
      answer: `El enganche sugerido es de ${formatMXN(m.suggestedDownPayment)} (alrededor del ${pct} % del precio de contado). Según la financiera y tu perfil, se puede dar menos enganche ajustando la tasa o el plazo; el monto final lo define la financiera.`,
    });
  }

  faqs.push({
    id: 'buro',
    question: `¿Puedo sacar la ${name} a crédito si estoy en buró?`,
    answer: BURO_ANSWER,
  });

  const specLine = ['Motor', 'Potencia', 'Transmisión']
    .map((k) => {
      const v = m.specs[k]?.trim();
      return v ? `${k}: ${escapeHtml(v)}` : null;
    })
    .filter(Boolean) as string[];
  if (specLine.length || m.engineCc > 0) {
    faqs.push({
      id: 'motor',
      question: `¿Qué motor tiene la ${name}?`,
      answer: specLine.length
        ? `${specLine.join('. ')}. La ficha completa está en esta misma página.`
        : `Tiene un motor de ${m.engineCc} cc. La ficha completa está en esta misma página.`,
    });
  }

  const cities = m.availableCities.filter(Boolean);
  faqs.push({
    id: 'entrega',
    question: `¿Dónde entregan la ${name}?`,
    answer: `${cities.length ? `Está disponible en ${escapeHtml(joinEs(cities))}. ` : ''}${ENTREGA_ANSWER}`,
  });

  return faqs;
}

/**
 * Motos para «Otras motos que te pueden interesar»: primero del mismo tipo y luego
 * por cercanía de precio. Sin la misma moto, sus otros años ni versiones viejas duplicadas.
 */
export function relatedMotos(m: Motorcycle, list: Motorcycle[], n = 4): Motorcycle[] {
  const base = slugWithoutYear(m.slug);
  const brand = brandPath(m.brand);
  const price = cashPrice(m);
  const pool = list.filter(
    (x) =>
      x.id !== m.id &&
      !(brandPath(x.brand) === brand && slugWithoutYear(x.slug) === base) &&
      !newerModelYear(x, list)
  );
  const score = (x: Motorcycle) =>
    (x.category === m.category ? 0 : 1) * 1e9 + Math.abs(cashPrice(x) - price);
  return [...pool].sort((a, b) => score(a) - score(b)).slice(0, n);
}

/** Datos de una marca para su página: rango de precios, mensualidad mínima, tipos y ciudades. */
export function brandSummary(motos: Motorcycle[]) {
  const prices = motos.map((m) => cashPrice(m)).filter((p) => p > 0);
  const monthlies = motos.map((m) => m.monthlyFrom).filter((p) => p > 0);
  const byPrice = [...motos].filter((m) => cashPrice(m) > 0).sort((a, b) => cashPrice(a) - cashPrice(b));
  const categories = Array.from(new Set(motos.map((m) => m.category).filter(Boolean)));
  const cities = Array.from(new Set(motos.flatMap((m) => m.availableCities).filter(Boolean)));
  return {
    count: motos.length,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    minMonthly: monthlies.length ? Math.min(...monthlies) : 0,
    cheapest: byPrice[0],
    categories,
    cities,
  };
}

export function brandSeoTitle(brand: string): string {
  return `Motos ${brand} a crédito: precios y mensualidades`;
}

export function brandSeoDescription(brand: string, motos: Motorcycle[]): string {
  const s = brandSummary(motos);
  const modelos = s.count === 1 ? '1 moto' : `${s.count} motos`;
  let d = `${modelos} ${brand} nuevas`;
  if (s.minMonthly > 0) d += ` a crédito desde ${formatMXN(s.minMonthly)}/mes`;
  if (s.minPrice > 0) {
    d +=
      s.minPrice === s.maxPrice
        ? `, ${formatMXN(s.minPrice)} de contado`
        : `, de ${formatMXN(s.minPrice)} a ${formatMXN(s.maxPrice)} de contado`;
  }
  return `${d}. Aplica en línea y Finva te asigna la financiera con más probabilidad de aprobarte.`;
}

/** Preguntas de la página de marca, con datos de esa marca. */
export function brandFaqs(brand: string, motos: Motorcycle[]): FaqItem[] {
  const s = brandSummary(motos);
  const b = escapeHtml(brand);
  const faqs: FaqItem[] = [];
  if (s.cheapest) {
    const c = s.cheapest;
    faqs.push({
      id: 'mas-barata',
      question: `¿Cuál es la moto ${brand} más barata?`,
      answer: `En MotoClick.mx la ${b} más económica es la <a href="${motoHref(c)}">${escapeHtml(motoName(c))}</a>, en ${formatMXN(cashPrice(c))} de contado${c.monthlyFrom > 0 ? ` o a crédito desde ${formatMXN(c.monthlyFrom)} al mes` : ''}.`,
    });
  }
  if (s.minPrice > 0) {
    faqs.push({
      id: 'precio',
      question: `¿Cuánto cuesta una moto ${brand} a crédito?`,
      answer: `Las motos ${b} van de ${formatMXN(s.minPrice)} a ${formatMXN(s.maxPrice)} de contado.${s.minMonthly > 0 ? ` A crédito, la mensualidad estimada empieza en ${formatMXN(s.minMonthly)}.` : ''} La mensualidad final cambia según el enganche, el plazo, tu perfil crediticio y la financiera que te apruebe.`,
    });
  }
  faqs.push({
    id: 'modelos',
    question: `¿Qué modelos ${brand} hay a crédito?`,
    answer: `Hay ${s.count === 1 ? '1 modelo' : `${s.count} modelos`}: ${motos
      .map((m) => `<a href="${motoHref(m)}">${escapeHtml(`${m.model} ${m.year}`)}</a>`)
      .join(', ')}.`,
  });
  faqs.push({
    id: 'buro',
    question: `¿Puedo sacar una moto ${brand} a crédito si estoy en buró?`,
    answer: BURO_ANSWER,
  });
  faqs.push({
    id: 'entrega',
    question: `¿Dónde entregan las motos ${brand}?`,
    answer: `${s.cities.length ? `Están disponibles en ${escapeHtml(joinEs(s.cities))}. ` : ''}${ENTREGA_ANSWER}`,
  });
  return faqs;
}

function plainText(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function faqPageNode(url: string, faqs: FaqItem[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    inLanguage: 'es-MX',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: plainText(f.answer) },
    })),
  };
}

export function breadcrumbNode(
  url: string,
  items: { name: string; path: string }[]
): Record<string, unknown> {
  const base = site.url.replace(/\/$/, '');
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${base}${it.path}`,
    })),
  };
}

/** JSON-LD extra de la ficha (el Product sigue en product-jsonld.ts): migas y preguntas. */
export function buildMotoPageJsonLd(m: Motorcycle, faqs: FaqItem[]): Record<string, unknown> {
  const base = site.url.replace(/\/$/, '');
  const url = `${base}${modelPath(m)}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbNode(url, [
        { name: 'Inicio', path: '/' },
        { name: 'Motos a crédito', path: '/motos-a-credito' },
        { name: `Motos ${m.brand}`, path: `/motos/${brandPath(m.brand)}` },
        { name: m.model, path: modelPath(m) },
      ]),
      faqPageNode(url, faqs),
    ],
  };
}

/** JSON-LD de la página de marca: CollectionPage con su ItemList, migas y preguntas. */
export function buildBrandPageJsonLd(
  brand: string,
  motos: Motorcycle[],
  faqs: FaqItem[],
  title: string,
  description: string
): Record<string, unknown> {
  const base = site.url.replace(/\/$/, '');
  const path = `/motos/${brandPath(brand)}`;
  const url = `${base}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: 'es-MX',
        isPartOf: { '@id': `${base}/#website` },
        publisher: { '@id': `${base}/#organization` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          name: `Motos ${brand} a crédito`,
          numberOfItems: motos.length,
          itemListElement: motos.map((m, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: motoName(m),
            url: `${base}${motoHref(m)}`,
          })),
        },
      },
      breadcrumbNode(url, [
        { name: 'Inicio', path: '/' },
        { name: 'Motos a crédito', path: '/motos-a-credito' },
        { name: `Motos ${brand}`, path },
      ]),
      faqPageNode(url, faqs),
    ],
  };
}

/** Para incrustar JSON-LD en un <script> sin que un «</script>» del texto lo cierre. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

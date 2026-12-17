import { brandPath, cashPrice, formatMXN, modelPath } from '@/lib/catalog-format';
import { FINANCIERAS, catVigente, fechaRevision } from '@/lib/financieras';
import { creditoFaqs, CREDITO_STEPS } from '@/lib/motos-a-credito-content';
import { site } from '@/lib/site';
import type { Motorcycle } from '@/types/motorcycle';

/**
 * /llms.txt (https://llmstxt.org): resumen en Markdown para asistentes como
 * ChatGPT o Perplexity: qué es MotoClick, quién lo opera, cómo funciona el
 * crédito, las páginas clave y cada modelo con su precio de contado.
 *
 * Todo sale de lo que el sitio ya publica (lib/site.ts, las preguntas de
 * /motos-a-credito y la tabla de financieras de lib/financieras.ts), así que no
 * hay un texto aparte que mantener. Sin mensualidades de MotoClick: el único
 * costo del crédito que se publica es el CAT tal como lo publica cada
 * financiera, con su fecha y su fuente.
 */

const PAGES: { path: string; title: string; text: string }[] = [
  {
    path: '/motos-a-credito',
    title: 'Motos a crédito',
    text: 'catálogo de motos nuevas, requisitos y preguntas frecuentes del crédito',
  },
  {
    path: '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick',
    title: 'Así funciona',
    text: 'los 4 pasos para comprar tu moto a crédito, con detalle',
  },
  {
    path: '/motoclick-es-confiable',
    title: '¿MotoClick es confiable?',
    text: 'qué empresa opera el sitio y cómo verificarnos',
  },
  {
    path: '/envio-garantia',
    title: 'Envío y garantía',
    text: 'envío en Ciudad de México y el resto del país, y garantía según la marca',
  },
  {
    path: '/aviso-de-privacidad',
    title: 'Aviso de privacidad',
    text: 'qué datos personales se piden y para qué',
  },
  { path: '/blog', title: 'Blog', text: 'guías para elegir y comprar tu moto' },
];

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function fechaMx(date: Date): string {
  return date.toLocaleDateString('es-MX', {
    timeZone: 'America/Mexico_City',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function motoLine(m: Motorcycle, base: string): string {
  const details = [m.category, m.engineCc > 0 ? `${m.engineCc} cc` : '']
    .filter(Boolean)
    .join(', ');
  return `- [${m.brand} ${m.model} ${m.year}](${base}${modelPath(m)}): ${formatMXN(cashPrice(m))} de contado${details ? `. ${details}` : ''}.`;
}

export function buildLlmsTxt(motos: Motorcycle[], now: Date): string {
  const base = site.url.replace(/\/$/, '');
  const L = site.legal;
  // Una línea por modelo: el año más nuevo publicado, con la URL sin año.
  const latest = motos
    .filter((m) => m.isLatestYear !== false && cashPrice(m) > 0)
    .sort(
      (a, b) =>
        a.brand.localeCompare(b.brand, 'es') ||
        cashPrice(a) - cashPrice(b) ||
        a.model.localeCompare(b.model, 'es'),
    );

  const byBrand = new Map<string, Motorcycle[]>();
  for (const m of latest) byBrand.set(m.brand, [...(byBrand.get(m.brand) ?? []), m]);

  const out: string[] = [];
  out.push(`# ${site.brandName}`, '');
  out.push(`> ${site.brandDescription}`, '');
  out.push(
    `${site.brandName} lo opera ${L.name} (${L.shortName}), con domicilio en ${L.streetAddress}, ${L.locality}, ${L.region}, C.P. ${L.postalCode}. WhatsApp: ${site.whatsappDisplay}. Sitio: ${base}.`,
    '',
  );

  out.push('## Cómo funciona', '');
  CREDITO_STEPS.forEach((step, i) => {
    const title = step.title.replace(/^\d+\.\s*/, '');
    out.push(`${i + 1}. **${title}.** ${step.text}`);
  });
  out.push('');

  out.push('## Preguntas frecuentes', '');
  for (const faq of creditoFaqs(now)) {
    out.push(`### ${plainText(faq.question)}`, '', plainText(faq.answer), '');
  }

  out.push('## Financieras aliadas y su CAT', '');
  out.push(
    `CAT y condiciones que publica cada financiera en su propio sitio, revisados el ${fechaRevision()}. Para fines informativos y de comparación: el CAT de cada cliente depende de su perfil, el plazo y el enganche.`,
    '',
  );
  for (const f of FINANCIERAS) {
    const cat = catVigente(f, now);
    const partes = [
      cat ? `${cat.texto} (${cat.detalle.replace(/\.$/, '')})` : 'No publica su CAT en su sitio',
      f.plazo ? `Plazo: ${f.plazo}` : '',
      f.enganche ? `Enganche: ${f.enganche}` : '',
      f.requisitos ? `Requisitos: ${f.requisitos}` : '',
      f.nota ?? '',
      `Fuente: ${f.fuente}`,
    ].filter(Boolean);
    out.push(`- **${f.nombre}, ${f.producto}.** ${partes.map((p) => p.replace(/\.$/, '')).join('. ')}.`);
  }
  out.push('');

  out.push('## Páginas principales', '');
  for (const p of PAGES) out.push(`- [${p.title}](${base}${p.path}): ${p.text}.`);
  out.push('');

  if (byBrand.size > 0) {
    out.push('## Motos por marca', '');
    for (const [brand, list] of byBrand) {
      const n = list.length === 1 ? '1 modelo' : `${list.length} modelos`;
      out.push(
        `- [${brand} a crédito](${base}/motos/${brandPath(brand)}): ${n}, desde ${formatMXN(cashPrice(list[0]))} de contado.`,
      );
    }
    out.push('');

    out.push('## Modelos', '');
    for (const m of latest) out.push(motoLine(m, base));
    out.push('');
    out.push(
      `Precios de contado consultados el ${fechaMx(now)}; pueden cambiar. La ficha de cada moto tiene el precio vigente. La mensualidad, el enganche y la tasa dependen de la financiera que aprueba el crédito.`,
      '',
    );
  }

  return out.join('\n');
}

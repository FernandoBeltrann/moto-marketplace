/**
 * CAT y condiciones que publica cada financiera aliada en su propio sitio.
 * Alimenta la tabla de /motos-a-credito#financieras, la pregunta «¿Cuál es el
 * CAT de una moto a crédito?» y /llms.txt.
 *
 * Por qué: ChatGPT busca «crédito para moto CAT tasa enganche 2026» antes de
 * contestar, y MotoClick no publicaba ningún dato (doc «MotoClick en ChatGPT»,
 * Profound, 16 dic 2026).
 *
 * Reglas:
 * - Copiar cada dato tal como lo publica la financiera (etiqueta, cifra, «sin
 *   IVA» si lo dice y la fecha). No redondear ni cambiar «CAT promedio» por otra
 *   etiqueta: son sus condiciones, no las nuestras.
 * - `mostrarHasta`: después de ese día la tabla deja de mostrar la cifra y manda
 *   a la fuente, para que nunca quede publicado un CAT vencido. Usar la vigencia
 *   que publica la financiera; si no publica vigencia, el fin del mes siguiente a
 *   la revisión. Al revisar de nuevo, actualizar la cifra, la fecha y este campo.
 * - Revisado por última vez: `FINANCIERAS_REVISADAS_EL`.
 */

export type CatPublicado = {
  /** Tal como lo publica la financiera. */
  texto: string;
  /** Fecha de cálculo, vigencia o nota que acompaña la cifra, como la publica. */
  detalle: string;
  /** YYYY-MM-DD, inclusive. Después de este día ya no se muestra la cifra. */
  mostrarHasta: string;
  /** La cifra con su fecha en pocas palabras, para la pregunta «¿Cuál es el CAT…?». */
  resumen: string;
};

export type Financiera = {
  id: string;
  nombre: string;
  producto: string;
  /** `null` si la financiera no publica su CAT en su sitio. */
  cat: CatPublicado | null;
  plazo: string | null;
  enganche: string | null;
  requisitos: string | null;
  nota?: string;
  /** Página de la financiera de donde salen los datos. */
  fuente: string;
};

export const FINANCIERAS_REVISADAS_EL = '2026-12-16';

export const FINANCIERAS: Financiera[] = [
  {
    id: 'bbva',
    nombre: 'BBVA',
    producto: 'Crédito Moto',
    cat: {
      texto: 'CAT promedio 28.5% sin IVA',
      detalle:
        'Informativo. Fecha de cálculo: 30 de junio de 2026. Vigencia de la oferta: 31 de diciembre de 2026.',
      mostrarHasta: '2026-12-31',
      resumen: '28.5% sin IVA (vigente al 31 de diciembre de 2026; solo motos de 250 cc o más)',
    },
    plazo: '12 a 48 meses',
    enganche: null,
    requisitos: 'Más de 18 años, ingreso mínimo de $6,000 y buen historial de crédito',
    nota: 'Solo motos nuevas de uso particular de 250 cc o más. Tasa fija anual de 12.99% a 19.99%.',
    fuente: 'https://www.bbva.mx/personas/productos/creditos/credito-moto.html',
  },
  {
    id: 'creditogo',
    nombre: 'CrediToGo',
    producto: 'Crédito para moto',
    cat: {
      texto: 'CAT promedio 33.11%',
      detalle: 'Actualizado a abril de 2026, sujeto a cambios sin previo aviso.',
      mostrarHasta: '2027-01-31',
      resumen: '33.11% (actualizado a abril de 2026)',
    },
    plazo: 'Hasta 48 meses',
    enganche: 'Desde 10%',
    requisitos: null,
    fuente: 'https://creditogo.mx/credito-para-moto/',
  },
  {
    id: 'galgo',
    nombre: 'Galgo',
    producto: 'Crédito para moto',
    cat: {
      texto: 'CAT promedio estimado sin IVA: 100.69%',
      detalle:
        'Calculado en mayo de 2026 con base en los créditos activos otorgados. Solo informativo.',
      mostrarHasta: '2027-01-31',
      resumen: '100.69% sin IVA, estimado (calculado en mayo de 2026)',
    },
    plazo: 'Hasta 36 pagos mensuales',
    enganche: 'Desde 10%',
    // El ingreso mínimo sale de galgo.com/mx/preguntas-frecuentes.
    requisitos: 'Ingresos comprobables desde $5,000 al mes',
    fuente: 'https://www.galgo.com/mx/credito-motos',
  },
  {
    id: 'santander',
    nombre: 'Santander',
    producto: 'Crédito Automotriz (incluye motos)',
    cat: null,
    plazo: 'Hasta 60 meses en motos',
    enganche: 'Desde 20% en motos',
    requisitos: 'De 18 a 69 años, ingreso mínimo de $7,000 al mes y 1 año en tu empleo',
    fuente: 'https://www.santander.com.mx/personas/credito-y-financiamiento/credito-automotriz',
  },
  {
    id: 'maxikash',
    nombre: 'Maxikash',
    producto: 'Moto a crédito con pagos semanales',
    cat: null,
    plazo: 'Pagos semanales',
    enganche: 'Desde 10%',
    requisitos: 'INE vigente',
    fuente: 'https://maxikash.mx/',
  },
  {
    id: 'atrato',
    nombre: 'Atrato',
    producto: 'Compra ahora, paga después',
    cat: null,
    plazo: 'Hasta 24 meses',
    enganche: null,
    requisitos: null,
    fuente: 'https://www.atratopago.com/',
  },
];

/** Día de hoy en Ciudad de México, YYYY-MM-DD. */
function hoyMx(now: Date): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
}

/** El CAT que se puede mostrar hoy, o `null` si no publica o ya pasó `mostrarHasta`. */
export function catVigente(f: Financiera, now: Date): CatPublicado | null {
  if (!f.cat) return null;
  return hoyMx(now) <= f.cat.mostrarHasta ? f.cat : null;
}

/** «16 de diciembre de 2026». */
export function fechaRevision(): string {
  const [y, m, d] = FINANCIERAS_REVISADAS_EL.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('es-MX', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Dominio para citar la fuente sin enlazar (galgo.com, bbva.mx…). */
export function dominio(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

/**
 * Respuesta de «¿Cuál es el CAT de una moto a crédito?» con las cifras vigentes.
 * Texto plano: va igual en la página, en el FAQPage y en /llms.txt. Primero dice
 * qué es el CAT, porque mucha gente no lo sabe.
 */
export function respuestaCat(now: Date): string {
  const que =
    'El CAT (Costo Anual Total) resume en un porcentaje anual el costo de un crédito: intereses, comisiones y seguros obligatorios. Sirve para comparar: entre más bajo, más barato.';
  const cierre =
    'Tu CAT depende de tu perfil, el plazo y el enganche. Antes de firmar, pídelo y revísalo en tu contrato.';
  const con = FINANCIERAS.map((f) => ({ f, cat: catVigente(f, now) })).filter((x) => x.cat);
  if (con.length === 0) return `${que} En moto, el CAT depende de la financiera. ${cierre}`;
  const partes = con.map(({ f, cat }, i) =>
    i === 0 ? `${f.nombre} publica un CAT promedio de ${cat!.resumen}` : `${f.nombre}, de ${cat!.resumen}`,
  );
  const lista =
    partes.length === 1 ? partes[0] : `${partes.slice(0, -1).join('; ')}; y ${partes[partes.length - 1]}`;
  return `${que} En moto depende de la financiera: ${lista}. ${cierre}`;
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqAccordion, type FaqItem } from '@/components/FaqAccordion';
import { site } from '@/lib/site';
import { breadcrumbNode, faqPageNode, jsonLdString } from '@/lib/seo-moto';

/**
 * «¿MotoClick es confiable?» — quién opera el sitio y cómo funciona la compra.
 *
 * Search Console (sep–dic 2026): «motoclick es confiable», «motoclic es legal»,
 * «motoclick es legal» y «motoclick préstamo» suman ~1,000 impresiones con casi
 * 0 clics; Google mostraba «Envío y garantía» porque ninguna página respondía.
 * Es gente a punto de comprar que quiere verificarnos.
 *
 * Todo lo que dice sale de lo que el sitio ya publica: razón social y domicilio
 * (Aviso de privacidad), financieras aliadas (FAQ de /motos-a-credito), envío y
 * garantía (Envío y garantía) y los pasos (Así funciona). Revisar antes de
 * agregar cualquier dato nuevo.
 */
const PATH = '/motoclick-es-confiable';
const ASI_FUNCIONA_PATH = '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick';
const TITLE = '¿MotoClick es confiable? Quién está detrás y cómo funciona';
const DESCRIPTION =
  'MotoClick.mx es la plataforma de Finva (Finvatecapp S.A. de C.V.) para comprar motos nuevas a crédito con financieras aliadas, factura original y garantía de fabricante.';

const L = site.legal;
const ADDRESS = `${L.streetAddress}, ${L.locality}, ${L.region}, C.P. ${L.postalCode}`;
const FINANCIERAS = 'HeyBanco, Santander, BBVA, Atrato, Maxikash, CrediToGo o Galgo';

const STEPS = [
  {
    title: 'Selecciona tu moto',
    text: 'Elige tu moto nueva del catálogo y calcula una mensualidad estimada antes de aplicar.',
  },
  {
    title: 'Aplica en línea',
    text: 'Llenas la solicitud digital y autorizas la consulta de tu historial crediticio. Un agente Finva te contacta por WhatsApp.',
  },
  {
    title: 'Recibe tu aprobación',
    text: 'La respuesta tarda desde 3 minutos hasta 24 horas, según la financiera. Si te rechazan, buscamos otra opción.',
  },
  {
    title: 'Estrena tu moto',
    text: 'Pagas el enganche (si aplica), firmas tu contrato y recoges tu moto en la agencia, normalmente de 1 a 10 días hábiles después de aprobado.',
  },
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'confiable',
    question: '¿MotoClick es confiable?',
    answer: `MotoClick.mx es la plataforma de Finva, operada por ${L.name}. Vendemos motos nuevas con factura original a tu nombre y garantía de fabricante, y el crédito lo otorga una financiera aliada, que es la que define la aprobación y los términos. Puedes escribirnos por WhatsApp al ${site.whatsappDisplay} antes de dar cualquier paso.`,
  },
  {
    id: 'empresa',
    question: '¿MotoClick es legal? ¿Qué empresa está detrás?',
    answer: `MotoClick.mx lo opera ${L.name} (${L.shortName}), una sociedad mexicana con domicilio en ${ADDRESS}. Es también la responsable del tratamiento de tus datos personales, como dice el <a href="/aviso-de-privacidad">Aviso de privacidad</a>.`,
  },
  {
    id: 'prestamos',
    question: '¿MotoClick da préstamos?',
    answer: `No directamente. MotoClick no es una financiera: Finva evalúa tu perfil y te conecta con una financiera aliada, como ${FINANCIERAS}, que es la que aprueba el crédito para tu moto y define sus términos.`,
  },
  {
    id: 'ubicacion',
    question: '¿Dónde está MotoClick?',
    answer: `${L.name} tiene su domicilio en ${ADDRESS}. La moto se entrega en la agencia o en el punto acordado; en Ciudad de México y área metropolitana, el envío no tiene costo.`,
  },
  {
    id: 'moto-nueva',
    question: '¿La moto es nueva y con factura?',
    answer:
      'Sí. Son motos nuevas, con factura original a tu nombre y la garantía de fabricante de cada marca. Los plazos y el servicio de la garantía están en la póliza de tu modelo (ver <a href="/envio-garantia">Envío y garantía</a>).',
  },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${site.url.replace(/\/$/, '')}${PATH}` },
  openGraph: {
    title: `${TITLE} | ${site.name}`,
    description: DESCRIPTION,
    type: 'website',
    url: `${site.url.replace(/\/$/, '')}${PATH}`,
    images: [{ url: site.logoPath }],
  },
};

function buildJsonLd() {
  const base = site.url.replace(/\/$/, '');
  const url = `${base}${PATH}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${url}#webpage`,
        url,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'es-MX',
        isPartOf: { '@id': `${base}/#website` },
        about: { '@id': `${base}/#organization` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      breadcrumbNode(url, [
        { name: 'Inicio', path: '/' },
        { name: '¿MotoClick es confiable?', path: PATH },
      ]),
      faqPageNode(url, FAQS),
    ],
  };
}

export default function MotoclickEsConfiablePage() {
  return (
    <main className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(buildJsonLd()) }} />
      <div className="container" style={{ maxWidth: 760 }}>
        <p className="small muted" style={{ marginBottom: 12 }}>
          <Link href="/">Inicio</Link>
          {' · '}
          <Link href="/motos-a-credito">Motos a crédito</Link>
        </p>
        <span className="eyebrow">Quiénes somos</span>
        <h1>¿MotoClick es confiable?</h1>
        <div className="blog-body">
          <p>
            Es normal preguntarlo antes de dar tus datos o pagar un enganche. Aquí te decimos quién opera
            MotoClick.mx, qué hace y qué no, y cómo puedes verificarlo.
          </p>

          <h2>Quién está detrás de MotoClick.mx</h2>
          <p>
            MotoClick.mx es la plataforma de Finva para comprar motos nuevas a crédito. La opera{' '}
            <strong>{L.name}</strong>, con domicilio en {ADDRESS}. Es la misma empresa responsable de tus datos
            personales, como dice nuestro <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>.
          </p>

          <h2>MotoClick no es una financiera ni presta dinero directamente</h2>
          <p>
            Finva evalúa tu perfil y te conecta con una financiera aliada, como {FINANCIERAS}. La aprobación final y
            los términos del crédito los define la financiera, y el contrato lo firmas con ella.
          </p>

          <h2>Qué recibes</h2>
          <ul>
            <li>Una moto nueva, con factura original a tu nombre.</li>
            <li>
              La garantía de fabricante de la marca. Los plazos y el servicio dependen de la póliza de tu modelo (ver{' '}
              <Link href="/envio-garantia">Envío y garantía</Link>).
            </li>
            <li>
              En Ciudad de México y área metropolitana, envío sin costo. En el resto de la República la recoges en la
              agencia o en el punto acordado.
            </li>
          </ul>

          <h2>Cómo funciona la compra</h2>
          <ol>
            {STEPS.map((s) => (
              <li key={s.title}>
                <strong>{s.title}.</strong> {s.text}
              </li>
            ))}
          </ol>
          <p>
            El detalle de cada paso está en <Link href={ASI_FUNCIONA_PATH}>Así funciona comprar tu moto a crédito</Link>.
          </p>

          <h2>Tus datos</h2>
          <p>
            Solo consultamos tu historial en Buró de Crédito o Círculo de Crédito con tu autorización expresa. Tus
            datos se tratan conforme a la Ley Federal de Protección de Datos Personales en Posesión de los
            Particulares y puedes ejercer tus derechos ARCO; los detalles están en el{' '}
            <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>.
          </p>

          <h2>Cómo verificarlo antes de comprar</h2>
          <ul>
            <li>Revisa que estés en www.motoclick.mx.</li>
            <li>
              Escríbenos por WhatsApp al{' '}
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
                {site.whatsappDisplay}
              </a>
              : un agente Finva te atiende y te acompaña hasta la entrega.
            </li>
            <li>
              Nuestros perfiles oficiales:{' '}
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>{' '}
              e{' '}
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              .
            </li>
          </ul>
        </div>

        <h2>Preguntas frecuentes</h2>
        <FaqAccordion items={FAQS} />
        <p style={{ marginTop: 24 }}>
          <Link className="btn green" href="/motos-a-credito">
            Ver motos a crédito
          </Link>
        </p>
      </div>
    </main>
  );
}

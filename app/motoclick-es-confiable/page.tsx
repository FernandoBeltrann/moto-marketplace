import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLinks } from '@/components/BrandLinks';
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
 * Cada bloque lleva a la página del sitio que lo explica a fondo (Así funciona y
 * sus 4 pasos, Envío y garantía, Aviso de privacidad, preguntas de crédito).
 * Todo lo que dice sale de lo que el sitio ya publica: razón social y domicilio
 * (Aviso de privacidad), financieras aliadas y acompañamiento (preguntas de Así
 * funciona y /motos-a-credito), envío y garantía (Envío y garantía) y los pasos.
 * Revisar antes de agregar cualquier dato nuevo.
 */
const PATH = '/motoclick-es-confiable';
const ASI_FUNCIONA_PATH = '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick';
const TITLE = '¿MotoClick es confiable? Quién está detrás y cómo funciona';
const DESCRIPTION =
  'MotoClick.mx es la plataforma de Finva (Finvatecapp S.A. de C.V.) para comprar motos nuevas a crédito con financieras aliadas, factura original y garantía de fabricante.';

const L = site.legal;
const ADDRESS = `${L.streetAddress}, ${L.locality}, ${L.region}, C.P. ${L.postalCode}`;
const FINANCIERAS = 'HeyBanco, Santander, BBVA, Atrato, Maxikash, CrediToGo o Galgo';
const WHATSAPP_HREF = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hola, quiero saber más de MotoClick')}`;

/** Mismos pasos y textos que /motos-a-credito; cada uno abre su pestaña en Así funciona (StepsTabs). */
const STEPS = [
  {
    id: 'selecciona',
    title: 'Selecciona tu moto',
    text: 'Elige tu moto nueva del catálogo y calcula una mensualidad estimada antes de aplicar.',
  },
  {
    id: 'aplica',
    title: 'Aplica en línea',
    text: 'Llenas la solicitud digital y autorizas la consulta de tu historial crediticio. Un agente Finva te contacta por WhatsApp.',
  },
  {
    id: 'aprueba',
    title: 'Recibe tu aprobación',
    text: 'La respuesta tarda desde 3 minutos hasta 24 horas, según la financiera. Si te rechazan, buscamos otra opción.',
  },
  {
    id: 'estrena',
    title: 'Estrena tu moto',
    text: 'Pagas el enganche (si aplica), firmas tu contrato y recoges tu moto en la agencia, normalmente de 1 a 10 días hábiles después de aprobado.',
  },
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'confiable',
    question: '¿MotoClick es confiable?',
    answer: `MotoClick.mx es la plataforma de Finva, operada por ${L.name}. Compras una moto nueva con factura original a tu nombre y garantía de fabricante, y el crédito lo otorga una financiera aliada, que es la que define la aprobación y los términos. Puedes escribirnos por WhatsApp al ${site.whatsappDisplay} antes de dar cualquier paso.`,
  },
  {
    id: 'empresa',
    question: '¿MotoClick es legal? ¿Qué empresa está detrás?',
    answer: `MotoClick.mx lo opera ${L.name} (${L.shortName}), una sociedad mexicana con domicilio en ${ADDRESS}. Es también la responsable del tratamiento de tus datos personales, como dice el <a href="/aviso-de-privacidad">Aviso de privacidad</a>.`,
  },
  {
    id: 'prestamos',
    question: '¿MotoClick da préstamos?',
    answer: `No directamente. MotoClick no es una financiera: Finva evalúa tu perfil y te conecta con una financiera aliada, como ${FINANCIERAS}, que es la que aprueba el crédito para tu moto y define sus términos. <a href="${ASI_FUNCIONA_PATH}">Así funciona</a>.`,
  },
  {
    id: 'ubicacion',
    question: '¿Dónde está MotoClick?',
    answer: `${L.name} tiene su domicilio en ${ADDRESS}. La moto se entrega en la agencia o en el punto acordado; en Ciudad de México y área metropolitana, el envío no tiene costo (<a href="/envio-garantia">Envío y garantía</a>).`,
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

/** Íconos de las tarjetas: mismo trazo (1.75) que la fila de garantías de la ficha. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="trust-card__icon"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

const CARDS = [
  {
    title: 'Una empresa mexicana',
    text: `MotoClick.mx lo opera ${L.name} (${L.shortName}), con domicilio en ${ADDRESS}.`,
    link: { href: '/aviso-de-privacidad', label: 'Ver el aviso de privacidad' },
    icon: (
      <>
        <path d="M4 20.5h16" />
        <path d="M6 20.5V8l6-4 6 4v12.5" />
        <path d="M10 20.5v-5h4v5" />
        <path d="M9.5 10.5h.01M14.5 10.5h.01" />
      </>
    ),
  },
  {
    title: 'Motos nuevas con factura',
    text: 'Factura original a tu nombre y la garantía de fabricante de cada marca. Envío sin costo en Ciudad de México y área metropolitana.',
    link: { href: '/envio-garantia', label: 'Ver envío y garantía' },
    icon: (
      <>
        <path d="M12 3.5l6.5 2.4v5c0 4-2.7 7.3-6.5 8.6-3.8-1.3-6.5-4.6-6.5-8.6v-5z" />
        <path d="M9.3 11.8l1.9 1.9 3.6-3.7" />
      </>
    ),
  },
  {
    title: 'Financieras aliadas',
    text: `Finva te conecta con ${FINANCIERAS}. La aprobación y los términos del crédito los define la financiera.`,
    link: { href: '/motos-a-credito#preguntas-frecuentes', label: 'Ver preguntas sobre el crédito' },
    icon: (
      <>
        <rect x="3.5" y="6" width="17" height="12" rx="2.5" />
        <path d="M3.5 10h17" />
        <path d="M7.5 14.5h3" />
      </>
    ),
  },
] as const;

export default function MotoclickEsConfiablePage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(buildJsonLd()) }} />

      <section className="hero hero--catalog">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta de navegación">
            <Link href="/">Inicio</Link>
            <span className="breadcrumb__sep" aria-hidden>
              /
            </span>
            <span className="breadcrumb__current" aria-current="page">
              ¿MotoClick es confiable?
            </span>
          </nav>
          <div className="hero--catalog__copy">
            <span className="eyebrow">Quiénes somos</span>
            <h1>¿MotoClick es confiable?</h1>
            <p>
              Es normal preguntarlo antes de dar tus datos o pagar un enganche. Aquí está quién opera MotoClick.mx,
              qué hace y qué no, y cómo puedes verificarlo.
            </p>
            <div className="trust-ctas">
              <Link className="btn green" href={ASI_FUNCIONA_PATH}>
                Ver cómo funciona
              </Link>
              <a className="btn light" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
                Escríbenos por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Por qué puedes confiar">
        <div className="container">
          <ul className="trust-cards">
            {CARDS.map((c) => (
              <li className="trust-card" key={c.title}>
                <Icon>{c.icon}</Icon>
                <h2 className="trust-card__title">{c.title}</h2>
                <p className="trust-card__text">{c.text}</p>
                <Link className="trust-card__link" href={c.link.href}>
                  {c.link.label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="como-funciona">
        <div className="container">
          <div className="section-head section-head--stack">
            <div>
              <h2 id="como-funciona">Cómo funciona la compra</h2>
              <p>Cuatro pasos en línea, con un agente Finva que te acompaña por WhatsApp hasta la entrega.</p>
            </div>
            <Link className="btn" href={ASI_FUNCIONA_PATH}>
              Ver todo el proceso
            </Link>
          </div>
          <ol className="trust-steps">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <Link className="trust-step" href={`${ASI_FUNCIONA_PATH}#${s.id}`}>
                  <span className="trust-step__num">{i + 1}</span>
                  <strong className="trust-step__title">{s.title}</strong>
                  <span className="trust-step__text">{s.text}</span>
                  <span className="trust-step__more">Ver este paso →</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="que-hacemos">
        <div className="container">
          <h2 id="que-hacemos">Qué hace MotoClick y qué no</h2>
          <div className="trust-dodont">
            <div className="trust-dodont__col">
              <h3>Lo que hacemos</h3>
              <ul>
                <li>Evaluamos tu perfil y buscamos la financiera con más probabilidad de aprobarte.</li>
                <li>Gestionamos el trámite con la financiera y te acompañamos por WhatsApp hasta la entrega.</li>
                <li>Si una financiera te rechaza, buscamos otra opción.</li>
              </ul>
            </div>
            <div className="trust-dodont__col trust-dodont__col--no">
              <h3>Lo que no hacemos</h3>
              <ul>
                <li>No prestamos dinero directamente: el crédito lo otorga una financiera aliada.</li>
                <li>No definimos la aprobación final ni los términos del crédito: los define la financiera.</li>
                <li>No consultamos tu historial crediticio sin tu autorización expresa.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="verificanos">
        <div className="container" style={{ maxWidth: 880 }}>
          <h2 id="verificanos">Cómo verificarnos antes de comprar</h2>
          <ul className="trust-verify">
            <li>
              <strong>Revisa la dirección.</strong> Estás en www.motoclick.mx.
            </li>
            <li>
              <strong>Escríbenos por WhatsApp</strong> al{' '}
              <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
                {site.whatsappDisplay}
              </a>
              : un agente Finva te atiende.
            </li>
            <li>
              <strong>Revisa nuestros perfiles oficiales</strong> en{' '}
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>{' '}
              e{' '}
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              .
            </li>
            <li>
              <strong>Lee cómo cuidamos tus datos</strong> en el <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>.
            </li>
          </ul>
        </div>
      </section>

      <section className="section" id="preguntas-frecuentes">
        <div className="container" style={{ maxWidth: 720 }}>
          <h2>Preguntas frecuentes</h2>
          <FaqAccordion items={FAQS} />
        </div>
      </section>

      <section className="section" aria-labelledby="elige">
        <div className="container trust-final">
          <h2 id="elige">Elige tu moto</h2>
          <p>Compara precios y mensualidades, y aplica en línea.</p>
          <div className="trust-ctas">
            <Link className="btn green" href="/motos-a-credito">
              Ver motos a crédito
            </Link>
            <Link className="btn light" href={ASI_FUNCIONA_PATH}>
              Así funciona
            </Link>
          </div>
          <h3 className="brand-links__heading">Motos a crédito por marca</h3>
          <BrandLinks />
        </div>
      </section>
    </main>
  );
}

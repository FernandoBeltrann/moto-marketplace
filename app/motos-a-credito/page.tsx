import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogClient } from '@/components/CatalogClient';
import { CatalogFallback } from '@/components/CatalogFallback';
import { FaqAccordion } from '@/components/FaqAccordion';
import { ApplyCreditCta } from '@/components/ApplyCreditCta';
import { VideoModalCard } from '@/components/VideoModalCard';
import { YouTubeThumbnail } from '@/components/YouTubeThumbnail';
import { BrandLinks } from '@/components/BrandLinks';
import { getMotorcycles } from '@/lib/catalog';
import { toApplyCreditMoto } from '@/lib/catalog-format';
import { creditoFaqs, CREDITO_STEPS as STEPS } from '@/lib/motos-a-credito-content';
import { FinancierasCat } from '@/components/FinancierasCat';
import { buildMotosACreditoJsonLd } from '@/lib/motos-a-credito-jsonld';
import { site } from '@/lib/site';

export const revalidate = 120;

/**
 * Landing SEO/ads para la búsqueda "moto a crédito" (recomendación de content gap:
 * convierte barato en Ads y no rankeaba orgánicamente). El término va en title, H1,
 * meta description y en los textos de los enlaces internos que apuntan aquí.
 * Todo el contenido sale de lo que ya dice "Así funciona" — no prometer nada
 * (tasas, "sin buró", plazos) que no esté ahí.
 */
const PAGE_PATH = '/motos-a-credito';
const ASI_FUNCIONA_PATH = '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick';
const PAGE_TITLE = 'Moto a crédito: motos nuevas en mensualidades';
const PAGE_DESCRIPTION =
  'Compra tu moto a crédito en línea: elige tu moto nueva, calcula tu mensualidad y te asignamos la financiera con más probabilidad de aprobarte.';

/** Video explicativo del hero: el mismo del home ("Cómo funciona MotoClick", 16:9). */
const VIDEO_ID = 'RlHX_EdgMkI';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: `${site.url.replace(/\/$/, '')}${PAGE_PATH}` },
  // Sin esto heredaba el og:url del layout (el home) en todas las páginas.
  openGraph: {
    title: `${PAGE_TITLE} | ${site.name}`,
    description: PAGE_DESCRIPTION,
    type: 'website',
    url: `${site.url.replace(/\/$/, '')}${PAGE_PATH}`,
    images: [{ url: site.logoPath }],
  },
};

/**
 * Página única del catálogo: el menú ya no tiene "Motos"; /motos redirige aquí
 * (next.config.js), conservando los filtros del buscador del home (?brand=…&budget=…&category=…).
 * Orden: título → catálogo (lo que busca el tráfico de Ads) → video, requisitos, pasos y FAQ
 * (lo que necesita Google para entender que esta página responde "moto a crédito").
 */
export default async function MotosACreditoPage() {
  const motos = await getMotorcycles();
  const applyMotos = motos.map(toApplyCreditMoto);
  const now = new Date();
  const FAQS = creditoFaqs(now);
  const brands = Array.from(new Set(motos.map((m) => m.brand))).sort();
  const brandList =
    brands.length > 1 ? `${brands.slice(0, -1).join(', ')} y ${brands[brands.length - 1]}` : brands[0] ?? '';

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildMotosACreditoJsonLd(
              motos,
              FAQS.map((f) => ({ question: f.question, answer: f.answer })),
              PAGE_TITLE,
              PAGE_DESCRIPTION,
            ),
          ).replace(/</g, '\\u003c'),
        }}
      />
      {/*
        FIN-154: la primera pantalla del celular es el título y el catálogo. El
        video y «Qué necesitas» bajaron a «Cómo funciona» (lo que decidió FIN-59
        para el sitio nuevo); el texto sigue en la página para el SEO de FIN-152.
      */}
      <section className="hero hero--catalog">
        <div className="container">
          <div className="hero--catalog__copy">
            <span className="eyebrow">Financiamiento gestionado por Finva</span>
            <h1>Tu moto a crédito, en mensualidades.</h1>
            <p>
              Compara motos, calcula una mensualidad estimada y aplica en línea. Finva evalúa tu perfil y te
              asigna la financiera aliada con mayor probabilidad de aprobarte.
            </p>
            <a className="btn green hero--catalog__cta" href="#inventario">Ver motos disponibles</a>
          </div>
        </div>
      </section>

      <section className="section section--catalog" id="inventario" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Elige tu moto a crédito</h2>
              <p>
                Todo el inventario disponible{brandList ? `: ${brandList}` : ''}. Filtra por marca, precio o uso.
              </p>
            </div>
          </div>
          <Suspense fallback={<CatalogFallback motos={motos} />}>
            <CatalogClient motos={motos} />
          </Suspense>
          {/* Después del catálogo para no mover la primera pantalla del celular (FIN-154). */}
          <h3 className="brand-links__heading">Motos a crédito por marca</h3>
          <BrandLinks />
        </div>
      </section>

      <section className="section" id="como-funciona">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Cómo sacar tu moto a crédito en 4 pasos</h2>
              <p>De elegir tu moto a recogerla en la agencia, con un agente Finva contigo por WhatsApp.</p>
            </div>
          </div>
          <div className="two-col como-layout">
            <div className="hero-card">
              <VideoModalCard
                thumbnail={<YouTubeThumbnail videoId={VIDEO_ID} />}
                location="motos_a_credito_como_funciona"
                videoId={VIDEO_ID}
                orientation="horizontal"
                applyMotos={applyMotos}
              />
              <div className="notice" style={{ marginTop: 16 }}>
                <strong>Qué necesitas normalmente:</strong> INE, comprobante de domicilio, comprobante de ingresos y
                autorización para consultar tu historial crediticio. Cada financiera pide algo distinto.
              </div>
            </div>
            <div className="steps-stack">
              {STEPS.map((step) => (
                <article className="card" key={step.id}>
                  <div className="card-body">
                    <h3 style={{ marginTop: 0 }}>
                      <Link href={`${ASI_FUNCIONA_PATH}#${step.id}`}>{step.title}</Link>
                    </h3>
                    <p className="muted" style={{ marginBottom: 0 }}>{step.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="financieras" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <div className="section-head section-head--stack">
            <div>
              <span className="eyebrow">Financieras aliadas</span>
              <h2>CAT, plazo y enganche de cada financiera</h2>
              <p className="muted" style={{ maxWidth: 720 }}>
                El CAT (Costo Anual Total) resume en un porcentaje anual el costo de un crédito:
                intereses, comisiones y seguros obligatorios. Entre más bajo, más barato. Cambia mucho
                de una financiera a otra, y las de CAT más bajo suelen pedir más requisitos; por eso
                Finva revisa tu perfil y te asigna la que tiene más probabilidad de aprobarte.
              </p>
            </div>
          </div>
          <FinancierasCat now={now} />
        </div>
      </section>

      <section className="section" id="preguntas-frecuentes">
        <div className="container" style={{ maxWidth: 720 }}>
          <h2>Preguntas frecuentes sobre motos a crédito</h2>
          <FaqAccordion items={FAQS} />
          <div className="cta-box">
            <ApplyCreditCta motos={applyMotos} />
            <div className="cta-box__sub">Sin compromiso · Un agente Finva te acompaña desde el primer paso</div>
          </div>
          <p className="small muted">
            ¿Quieres ver el proceso completo?{' '}
            <Link href={ASI_FUNCIONA_PATH}>Así funciona comprar tu moto a crédito</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}

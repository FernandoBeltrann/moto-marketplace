import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { MotorcycleViewTracker } from "@/components/MotorcycleViewTracker";
import { FinvaCheckout } from "@/components/FinvaCheckout";
import { PrecioContado } from "@/components/PrecioContado";
import { MotorcycleReviews } from "@/components/MotorcycleReviews";
import { MotorcycleGallery } from "@/components/MotorcycleGallery";
import { CalculaMensualidadLink } from "@/components/CalculaMensualidadLink";
import { ProductStickyBar } from "@/components/ProductStickyBar";
import { SpecList } from "@/components/SpecList";
import { StockAvailability } from "@/components/StockAvailability";
import { FaqAccordion } from "@/components/FaqAccordion";
import { RelatedMotos } from "@/components/RelatedMotos";
import { ModelYearSelector } from "@/components/ModelYearSelector";
import {
  brandPath,
  cashPrice,
  formatMXN,
  getMotorcycles,
  modelPath,
  resolveModelPage,
  slugWithoutYear,
} from "@/lib/catalog";
import { getMotorcycleReviews } from "@/lib/motorcycle-reviews";
import { getStockSummary } from "@/lib/finva/inventory";
import { buildProductJsonLd, absoluteAssetUrl } from "@/lib/product-jsonld";
import { site } from "@/lib/site";
import { orderSpecs, splitSpecs } from "@/lib/spec-order";
import {
  buildMotoPageJsonLd,
  jsonLdString,
  motoFaqs,
  motoName,
  motoSeoDescription,
  motoSeoTitle,
  relatedMotos,
} from "@/lib/seo-moto";

export const revalidate = 120;

type SearchParams = Record<string, string | string[] | undefined>;
type Props = {
  params: Promise<{ brand: string; slug: string }>;
  searchParams: Promise<SearchParams>;
};

/**
 * Se generan la URL de cada modelo (sin año) y las URLs con año de los años
 * viejos que siguen publicados. La URL con año del año más nuevo no: redirige a
 * la del modelo.
 */
export async function generateStaticParams() {
  const list = await getMotorcycles();
  const params = new Map<string, { brand: string; slug: string }>();
  for (const m of list) {
    const brand = brandPath(m.brand);
    const model = { brand, slug: slugWithoutYear(m.slug) };
    params.set(`${model.brand}/${model.slug}`, model);
    if (m.isLatestYear === false) params.set(`${brand}/${m.slug}`, { brand, slug: m.slug });
  }
  return [...params.values()];
}

/** `?utm_source=meta&fbclid=…` tal cual, para no perder la atribución al redirigir. */
function toQueryString(sp: SearchParams): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (Array.isArray(v)) v.forEach((x) => qs.append(k, x));
    else if (v != null) qs.append(k, v);
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/**
 * La moto de la URL (ver `resolveModelPage`): la del modelo sin año, o un año
 * viejo que sigue publicado. Las URLs con año que ya no aplican redirigen con 308
 * a la del modelo, con los mismos parámetros (utm, gclid, fbclid) para que un
 * anuncio que apunte a una URL vieja no pierda su atribución. `searchParams` solo
 * se lee al redirigir, así que las fichas siguen siendo estáticas (ISR).
 */
async function getPageOrRedirect(
  brand: string,
  slug: string,
  searchParams?: Promise<SearchParams>,
) {
  const { page, redirectTo } = await resolveModelPage(brand, slug);
  if (redirectTo) {
    const qs = searchParams ? toQueryString(await searchParams) : "";
    permanentRedirect(`${redirectTo}${qs}`);
  }
  return page;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { brand, slug } = await params;
  const page = await getPageOrRedirect(brand, slug, searchParams);
  if (!page) return { title: "Moto no encontrada" };
  const { moto } = page;
  // Una sola URL por modelo: los años viejos apuntan su canonical a la del modelo.
  const canonical = `${site.url}${modelPath(moto)}`;
  const title = motoSeoTitle(moto);
  const description = motoSeoDescription(moto);
  return {
    // Sin « | MotoClick.mx»: Google ya muestra el nombre del sitio arriba del
    // resultado y el sufijo empujaba la mensualidad fuera de lo visible.
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonical,
      images: moto.imageUrl
        ? [{ url: absoluteAssetUrl(moto.imageUrl) }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: moto.imageUrl ? [absoluteAssetUrl(moto.imageUrl)] : undefined,
    },
  };
}

/** Íconos de la fila de garantías: mismo trazo (1.75) para que se lean como un set. */
function TrustIcon({ name }: { name: "truck" | "shield" | "bolt" }) {
  const paths = {
    truck: (
      <>
        <path d="M3 7.5h9.5v8H3z" />
        <path d="M12.5 10.5H16l3 3v2h-6.5z" />
        <circle cx="6.5" cy="16.5" r="1.8" />
        <circle cx="16" cy="16.5" r="1.8" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3.5l6.5 2.4v5c0 4-2.7 7.3-6.5 8.6-3.8-1.3-6.5-4.6-6.5-8.6v-5z" />
        <path d="M9.3 11.8l1.9 1.9 3.6-3.7" />
      </>
    ),
    bolt: <path d="M13.2 3.5L6.4 13h4.6l-.9 7.5L17.6 11H13z" />,
  };
  return (
    <svg
      className="trust-item__icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

/** `id` de la sección del package: destino de «Calcula tu mensualidad» (FIN-154). */
const PACKAGE_ANCHOR = "compra";

export default async function ProductPage({ params, searchParams }: Props) {
  const { brand, slug } = await params;
  const page = await getPageOrRedirect(brand, slug, searchParams);
  if (!page) notFound();
  const { moto, group } = page;

  const [reviews, stock] = await Promise.all([
    getMotorcycleReviews(moto.id),
    getStockSummary({ brand: moto.brand, finvaMotorcycleId: moto.finvaMotorcycleId }),
  ]);
  const jsonLd = buildProductJsonLd(moto, { reviews });
  // SEO: preguntas con los datos de esta moto, migas y motos relacionadas
  // (enlaces internos para que Google llegue a las fichas nuevas).
  const faqs = motoFaqs(moto);
  const pageJsonLd = buildMotoPageJsonLd(moto, faqs);
  const related = relatedMotos(moto, await getMotorcycles(), 4);

  // Portada primero y luego `gallery_urls`, sin vacíos ni repetidos.
  const galleryImages = [moto.imageUrl, ...(moto.galleryUrls ?? [])]
    .map((u) => (u ?? "").trim())
    .filter((u, i, arr) => u !== "" && arr.indexOf(u) === i);

  // FIN-194: la ficha en orden fijo (jsonb no respeta el orden) y plegable.
  const { featured: specsFeatured, extra: specsExtra } = splitSpecs(
    orderSpecs(moto.specs),
  );

  return (
    <main className="product-hero">
      <MotorcycleViewTracker motorcycle={moto} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(pageJsonLd) }}
      />

      <div className="container">
        <nav className="breadcrumb" aria-label="Ruta de navegación">
          <Link href="/motos-a-credito">Motos a crédito</Link>
          <span className="breadcrumb__sep" aria-hidden>
            /
          </span>
          {/* La marca enlaza a su página (/motos/[marca]), ya no al catálogo con ?brand=. */}
          <Link href={`/motos/${brandPath(moto.brand)}`}>{moto.brand}</Link>
          <span className="breadcrumb__sep" aria-hidden>
            /
          </span>
          <span className="breadcrumb__current" aria-current="page">
            {moto.model}
          </span>
        </nav>
      </div>

      <div className="container product-grid">
        <div className="product-media-col">
          <div className="product-gallery">
            <MotorcycleGallery
              images={galleryImages}
              alt={`${moto.brand} ${moto.model} ${moto.year}`}
            />
          </div>

          <section
            className="product-section product-section--para-quien"
            aria-labelledby="para-quien"
          >
            <h2 id="para-quien" className="product-section__title">
              ¿Para quién es buena?
            </h2>
            <p className="product-section__lead">{moto.shortDescription}</p>
            <ul className="chip-row">
              {moto.bestFor.map((x) => (
                <li className="chip" key={x}>
                  {x}
                </li>
              ))}
            </ul>
          </section>

          <section
            className="product-section product-section--ficha"
            aria-labelledby="ficha"
          >
            <h2 id="ficha" className="product-section__title">
              Ficha rápida
            </h2>
            <SpecList featured={specsFeatured} extra={specsExtra} />
          </section>

          <section
            className="product-section product-section--faq"
            aria-labelledby="preguntas"
          >
            <h2 id="preguntas" className="product-section__title">
              Preguntas sobre la {motoName(moto)}
            </h2>
            <FaqAccordion items={faqs} />
          </section>
        </div>
        <aside className="sticky-box product-buy">
          <header className="product-head">
            <p className="product-head__meta">
              <span className="product-head__brand">{moto.brand}</span>
              <span className="product-head__dot" aria-hidden>
                ·
              </span>
              <span>{moto.year}</span>
              <span className="product-head__dot" aria-hidden>
                ·
              </span>
              <span>{moto.category}</span>
            </p>
            {/* La marca va en el H1: es parte de cómo se busca la moto («ktm duke 250»). */}
            <h1 className="product-head__title">
              {moto.brand} {moto.model}{" "}
              <span className="product-head__year">{moto.year}</span>
            </h1>
            {/* Una página por modelo: si hay más de un año publicado, se elige aquí (como Galgo). */}
            <ModelYearSelector group={group} current={moto} />
          </header>

          {/* Respuesta directa/corta para AEO (columna `first_answer`, opcional). */}
          {moto.firstAnswer ? (
            <p className="first-answer">{moto.firstAnswer}</p>
          ) : null}

          {/*
            Precio: con `show_price` (Directus) sale el bloque grande; si no,
            el resumen compacto de FIN-154, que siempre va bajo el nombre: es el
            mismo dato de la tarjeta del catálogo y llega en el HTML, sin
            esperar al package.
          */}
          {moto.showPrice ? (
            <div className="price-block">
              <div className="price-block__main">
                <span className="price-block__label">Precio de contado</span>
                <PrecioContado moto={moto} />
              </div>
              <dl className="price-block__meta">
                <div>
                  <dt>Desde</dt>
                  <dd>
                    {formatMXN(moto.monthlyFrom)}
                    <span className="price-suffix">/mes</span>
                  </dd>
                </div>
                <div>
                  <dt>Enganche sugerido</dt>
                  <dd>{formatMXN(moto.suggestedDownPayment)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <dl className="quick-price">
              <div>
                <dt>Precio de contado</dt>
                <dd>
                  <PrecioContado moto={moto} />
                </dd>
              </div>
              {moto.monthlyFrom > 0 ? (
                <div>
                  <dt>Desde</dt>
                  <dd className="quick-price__monthly">
                    {formatMXN(moto.monthlyFrom)}
                    <span className="price-suffix">/mes</span>
                  </dd>
                </div>
              ) : null}
            </dl>
          )}

          {/* FIN-181: dónde está la moto y en qué colores, si el distribuidor lleva inventario. */}
          {stock ? <StockAvailability stock={stock} /> : null}

          {/* En escritorio el package ya está al lado; el botón es para celular. */}
          <CalculaMensualidadLink
            targetId={PACKAGE_ANCHOR}
            motorcycleId={moto.id}
            location="ficha_resumen"
            className="btn green full product-cta"
          />

          <FinvaCheckout
            id={PACKAGE_ANCHOR}
            price={cashPrice(moto)}
            suggestedDownPayment={moto.suggestedDownPayment}
            motorcycle={{
              id: moto.id,
              brand: moto.brand,
              model: moto.model,
              year: moto.year,
              slug,
              name: `${moto.brand} ${moto.model} ${moto.year}`.trim(),
              finvaMotorcycleId: moto.finvaMotorcycleId ?? null,
            }}
            purchaseUrl={moto.purchaseUrl || site.defaultPurchaseUrl}
          />

          <ul className="trust-row">
            <li className="trust-item">
              <TrustIcon name="truck" />
              <span className="trust-item__label">Envío incluido en CDMX</span>
              <span className="trust-item__detail">
                En el resto del país se recoge en agencia, con envío según
                disponibilidad.
              </span>
            </li>
            <li className="trust-item">
              <TrustIcon name="shield" />
              <span className="trust-item__label">Garantía de agencia</span>
              <span className="trust-item__detail">
                Moto nueva, con factura original a tu nombre.
              </span>
            </li>
            <li className="trust-item">
              <TrustIcon name="bolt" />
              <span className="trust-item__label">Respuesta en minutos</span>
              <span className="trust-item__detail">
                Solicitas tu crédito sin salir de esta página.
              </span>
            </li>
          </ul>
        </aside>
      </div>

      <MotorcycleReviews reviews={reviews} />

      <RelatedMotos motos={related} brand={moto.brand} />

      <ProductStickyBar targetId={PACKAGE_ANCHOR} motorcycleId={moto.id}>
        {moto.monthlyFrom > 0 ? (
          <strong className="sticky-buy__monthly">
            Desde {formatMXN(moto.monthlyFrom)}
            <span className="price-suffix">/mes</span>
          </strong>
        ) : null}
        <span className="sticky-buy__cash">
          {formatMXN(cashPrice(moto))} de contado
        </span>
      </ProductStickyBar>
    </main>
  );
}

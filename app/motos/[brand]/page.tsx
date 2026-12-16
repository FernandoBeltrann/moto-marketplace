import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MotorcycleCard } from '@/components/MotorcycleCard';
import { FaqAccordion } from '@/components/FaqAccordion';
import { BrandLinks } from '@/components/BrandLinks';
import {
  brandPath,
  cashPrice,
  formatMXN,
  getBrands,
  getMotorcyclesByBrand,
  productPath,
} from '@/lib/catalog';
import { absoluteAssetUrl } from '@/lib/product-jsonld';
import { site } from '@/lib/site';
import {
  brandFaqs,
  brandSeoDescription,
  brandSeoTitle,
  brandSummary,
  buildBrandPageJsonLd,
  categoriesPhrase,
  categoryPhrase,
  jsonLdString,
} from '@/lib/seo-moto';

/**
 * Página de marca: /motos/yamaha, /motos/bajaj, …
 *
 * Antes /motos/[marca] daba 404 y la miga de la ficha llevaba a
 * /motos-a-credito?brand=…, cuyo canonical es el catálogo completo: no había una
 * página que pudiera posicionar «motos [marca] a crédito» ni «precios motos
 * [marca]», y las fichas nuevas solo tenían un enlace (el catálogo). Todo el
 * texto sale de los datos del catálogo, así que se actualiza solo.
 */
export const revalidate = 120;

const ASI_FUNCIONA_PATH = '/asi-funciona-comprar-tu-moto-a-credito-con-motoclick';

type Props = { params: Promise<{ brand: string }> };

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((b) => ({ brand: brandPath(b) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand: urlBrand } = await params;
  const motos = await getMotorcyclesByBrand(urlBrand);
  if (motos.length === 0) return { title: 'Marca no encontrada' };
  const brand = motos[0].brand;
  const title = brandSeoTitle(brand);
  const description = brandSeoDescription(brand, motos);
  const url = `${site.url.replace(/\/$/, '')}/motos/${brandPath(brand)}`;
  const image = motos.find((m) => m.imageUrl)?.imageUrl;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: 'website',
      url,
      images: image ? [{ url: absoluteAssetUrl(image) }] : undefined,
    },
  };
}

export default async function BrandPage({ params }: Props) {
  const { brand: urlBrand } = await params;
  const motos = await getMotorcyclesByBrand(urlBrand);
  if (motos.length === 0) notFound();

  const brand = motos[0].brand;
  const s = brandSummary(motos);
  const faqs = brandFaqs(brand, motos);
  const title = brandSeoTitle(brand);
  const description = brandSeoDescription(brand, motos);
  const jsonLd = buildBrandPageJsonLd(brand, motos, faqs, title, description);
  const tipos = categoriesPhrase(s.categories);

  let lead = `En MotoClick.mx tienes ${s.count === 1 ? '1 modelo' : `${s.count} modelos`} ${brand} nuevos`;
  if (tipos) lead += ` (${tipos})`;
  if (s.minPrice > 0) lead += `, desde ${formatMXN(s.minPrice)} de contado`;
  if (s.minMonthly > 0) lead += ` o ${formatMXN(s.minMonthly)} al mes a crédito`;
  lead += '. Elige tu moto, aplica en línea y Finva te asigna la financiera con más probabilidad de aprobarte.';

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      <section className="hero hero--catalog">
        <div className="container">
          <nav className="breadcrumb" aria-label="Ruta de navegación">
            <Link href="/">Inicio</Link>
            <span className="breadcrumb__sep" aria-hidden>
              /
            </span>
            <Link href="/motos-a-credito">Motos a crédito</Link>
            <span className="breadcrumb__sep" aria-hidden>
              /
            </span>
            <span className="breadcrumb__current" aria-current="page">
              {brand}
            </span>
          </nav>
          <div className="hero--catalog__copy">
            <span className="eyebrow">Motos {brand} nuevas · Financiamiento gestionado por Finva</span>
            <h1>Motos {brand} a crédito</h1>
            <p>{lead}</p>
            <a className="btn green hero--catalog__cta" href="#modelos">
              Ver motos {brand}
            </a>
          </div>
        </div>
      </section>

      <section className="section section--catalog" id="modelos" style={{ scrollMarginTop: 80 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Modelos {brand} a crédito</h2>
              <p>Precio de contado y mensualidad estimada de cada moto. Toca una para ver su ficha y calcular tu mensualidad.</p>
            </div>
          </div>
          <div className="grid">
            {motos.map((moto) => (
              <MotorcycleCard moto={moto} key={moto.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="precios">
        <div className="container" style={{ maxWidth: 880 }}>
          <h2>Precios de motos {brand}</h2>
          <p className="muted">
            Precios de contado en MotoClick.mx. Las mensualidades son estimadas y pueden cambiar según precio final,
            enganche, plazo, perfil crediticio y financiera.
          </p>
          <div className="price-table-wrap">
            <table className="price-table">
              <thead>
                <tr>
                  <th scope="col">Modelo</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Precio de contado</th>
                  <th scope="col">A crédito desde</th>
                </tr>
              </thead>
              <tbody>
                {motos.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">
                      <Link href={productPath(m)}>
                        {m.brand} {m.model} {m.year}
                      </Link>
                    </th>
                    <td>{categoryPhrase(m)}</td>
                    <td>{formatMXN(cashPrice(m))}</td>
                    <td>{m.monthlyFrom > 0 ? `${formatMXN(m.monthlyFrom)}/mes` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" id="preguntas-frecuentes">
        <div className="container" style={{ maxWidth: 720 }}>
          <h2>Preguntas sobre motos {brand} a crédito</h2>
          <FaqAccordion items={faqs} />
          <p className="small muted">
            ¿Quieres ver el proceso completo? <Link href={ASI_FUNCIONA_PATH}>Así funciona comprar tu moto a crédito</Link>.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Otras marcas a crédito</h2>
          <BrandLinks current={brandPath(brand)} label="Otras marcas" />
          <p className="small muted" style={{ marginTop: 16 }}>
            <Link href="/motos-a-credito">Ver todas las motos a crédito</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

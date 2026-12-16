import Image from 'next/image';
import Link from 'next/link';
import type { Motorcycle } from '@/types/motorcycle';
import { brandPath, cashPrice, formatMXN, motoHref } from '@/lib/catalog-format';

/**
 * «Otras motos que te pueden interesar» al pie de la ficha. Son enlaces normales
 * (sin el package ni botones de compra) para que la ficha no compita con su propio
 * CTA y para que Google encuentre las fichas nuevas desde las que ya conoce.
 */
export function RelatedMotos({ motos, brand }: { motos: Motorcycle[]; brand: string }) {
  if (motos.length === 0) return null;
  return (
    <section className="section related-motos" aria-labelledby="relacionadas">
      <div className="container">
        <div className="section-head section-head--stack">
          <div>
            <h2 id="relacionadas">Otras motos que te pueden interesar</h2>
            <p>Del mismo tipo o de un precio parecido, también a crédito.</p>
          </div>
          <Link className="btn" href={`/motos/${brandPath(brand)}`}>
            Ver todas las motos {brand}
          </Link>
        </div>
        <ul className="related-grid">
          {motos.map((m) => (
            <li key={m.id}>
              <Link className="mini-card" href={motoHref(m)}>
                <span className="mini-card__media">
                  {m.imageUrl ? (
                    <Image
                      src={m.imageUrl}
                      alt={`${m.brand} ${m.model} ${m.year}`}
                      fill
                      sizes="(max-width: 620px) 50vw, 260px"
                      className="bike-visual__img"
                    />
                  ) : null}
                </span>
                <span className="mini-card__meta">
                  {m.brand} · {m.category}
                </span>
                <strong className="mini-card__name">
                  {m.model} {m.year}
                </strong>
                <span className="mini-card__price">
                  {m.monthlyFrom > 0 ? `Desde ${formatMXN(m.monthlyFrom)}/mes · ` : ''}
                  {formatMXN(cashPrice(m))} de contado
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

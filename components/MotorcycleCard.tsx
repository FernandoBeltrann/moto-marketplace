'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Motorcycle } from '@/types/motorcycle';
import { PrecioContado } from '@/components/PrecioContado';
import { FinvaCheckoutModal } from '@/components/FinvaCheckoutModal';
import { cashPrice, formatMXN, productPath } from '@/lib/catalog-format';
import { site } from '@/lib/site';

/**
 * Tarjeta de moto. Con `compactOnMobile` (catálogo de /motos-a-credito, FIN-154)
 * en celular se vuelve horizontal: foto chica, nombre, precio y botones, sin
 * descripción ni etiquetas, para que la primera moto y su botón quepan en la
 * primera pantalla. En escritorio se ve igual que siempre.
 *
 * `memo`: al filtrar el catálogo, las tarjetas que siguen en la lista no se
 * vuelven a pintar (FIN-155, INP de los filtros).
 */
export const MotorcycleCard = memo(function MotorcycleCard({
  moto,
  compactOnMobile = false,
}: {
  moto: Motorcycle;
  compactOnMobile?: boolean;
}) {
  const hasPhoto = Boolean(moto.imageUrl);
  return (
    <article className={'card' + (compactOnMobile ? ' card--compact-mobile' : '')}>
      <Link
        href={productPath(moto)}
        className={'bike-visual' + (hasPhoto ? ' bike-visual--photo' : '')}
        aria-label={`Ver ${moto.brand} ${moto.model}`}
      >
        {hasPhoto && moto.imageUrl ? (
          <Image
            src={moto.imageUrl}
            alt={`${moto.brand} ${moto.model} ${moto.year}`}
            fill
            className="bike-visual__img"
            sizes={
              compactOnMobile
                ? '(max-width: 620px) 128px, (max-width: 900px) 100vw, 360px'
                : '(max-width: 900px) 100vw, 360px'
            }
          />
        ) : (
          <div className="bike-line" />
        )}
      </Link>
      <div className="card-body">
        <div className="card-info">
          <div className="small muted">{moto.brand} · {moto.year} · {moto.category}</div>
          <h3>{moto.model}</h3>
          <p>{moto.shortDescription}</p>
          <div className="tags">{moto.tags.slice(0, 3).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
        </div>
        <div className="card-footer">
          <div className="price-row">
            <div>
              <span className="small muted">Desde</span>
              <strong>
                {formatMXN(moto.monthlyFrom)}
                <span className="price-suffix">/mes</span>
              </strong>
            </div>
            <div className="price-row-price">
              <span className="small muted">Precio</span>
              <PrecioContado moto={moto} compact />
            </div>
          </div>
          <div className="card-actions">
            <FinvaCheckoutModal
              price={cashPrice(moto)}
              suggestedDownPayment={moto.suggestedDownPayment}
              motorcycle={{
                id: moto.id,
                brand: moto.brand,
                model: moto.model,
                year: moto.year,
                slug: moto.slug,
                name: `${moto.brand} ${moto.model} ${moto.year}`.trim(),
                finvaMotorcycleId: moto.finvaMotorcycleId ?? null,
              }}
              purchaseUrl={moto.purchaseUrl || site.defaultPurchaseUrl}
            >
              Cómprala ya
            </FinvaCheckoutModal>
            <Link className="btn light full" href={productPath(moto)}>Ver más detalles</Link>
          </div>
        </div>
      </div>
    </article>
  );
});

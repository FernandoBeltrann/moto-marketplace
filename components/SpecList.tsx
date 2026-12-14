'use client';

import { useId, useState } from 'react';
import type { SpecEntry } from '@/lib/spec-order';

type Props = {
  /** Lo que se ve al cargar (FIN-194: 6 datos). */
  featured: SpecEntry[];
  /** El resto, en el mismo orden; va en el HTML desde el inicio para que Google lo lea. */
  extra: SpecEntry[];
};

/**
 * Ficha rápida plegable (FIN-194). Los datos de más están en el HTML y solo se
 * ocultan con CSS; el botón va abajo y cambia a «Ver menos» cuando está abierta.
 */
export function SpecList({ featured, extra }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const total = featured.length + extra.length;

  return (
    <div className="spec-fold" data-open={open ? 'true' : 'false'}>
      <dl className="spec-list" id={listId}>
        {featured.map(([k, v]) => (
          <div className="spec-row" key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        {extra.map(([k, v]) => (
          <div className="spec-row spec-row--extra" key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {extra.length > 0 ? (
        <button
          type="button"
          className="spec-fold__toggle"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Ver menos' : `Ver ficha completa (${total} datos)`}
        </button>
      ) : null}
    </div>
  );
}

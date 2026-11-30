'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { CalculaMensualidadLink } from '@/components/CalculaMensualidadLink';

/**
 * FIN-154: barra fija abajo, solo en celular (el CSS la oculta arriba de 860 px),
 * con precio, mensualidad y el botón al package. Se esconde mientras el package
 * (`#targetId`) está a la vista, que en celular es la primera pantalla.
 *
 * Entra y sale con `transform`, que no cuenta como salto de layout (CLS).
 */
export function ProductStickyBar({
  targetId,
  motorcycleId,
  children,
}: {
  targetId: string;
  motorcycleId: string;
  /** Precio y mensualidad, armados en el servidor. */
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === 'undefined') return;
    // Se descuentan los 96 px de abajo que ocupa la barra: si del package solo
    // asoma una orilla detrás de la barra, cuenta como que no está a la vista.
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { rootMargin: '0px 0px -96px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  return (
    <div className="sticky-buy" data-visible={visible ? 'true' : 'false'}>
      <div className="sticky-buy__inner">
        <div className="sticky-buy__prices">{children}</div>
        <CalculaMensualidadLink
          targetId={targetId}
          motorcycleId={motorcycleId}
          location="ficha_barra"
          className="btn green sticky-buy__cta"
          tabIndex={visible ? undefined : -1}
        >
          Calcular mensualidad
        </CalculaMensualidadLink>
      </div>
    </div>
  );
}

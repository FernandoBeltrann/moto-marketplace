'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { site } from '@/lib/site';
import {
  buildFinvaCallbacks,
  buildFinvaProduct,
  createFinvaInstance,
  DEFAULT_MONTHS,
  merchantAnalytics,
  safeContainerId,
  type FinvaBrickCommonProps,
  type FinvaBrickController,
} from '@/lib/finva/brick';

/**
 * Checkout brick de Finva (crédito con buró, contado y tarjeta) montado dentro
 * de la página de producto. El SDK inyecta un iframe aislado apuntando a la app
 * de Finva: los datos del cliente no pasan por este servidor y el comercio se
 * identifica solo por el `origin` de esta página (no hay llaves en el browser).
 *
 * FIN-155: el marco reserva desde el HTML el alto final del package
 * (`.finva-checkout__frame`), y el esqueleto va encima del iframe, no debajo.
 * Así ni el iframe (420 → 244 → 596 px mientras carga) ni el esqueleto al
 * quitarse mueven lo que está abajo.
 */
export function FinvaCheckout({
  price,
  suggestedDownPayment,
  months = DEFAULT_MONTHS,
  motorcycle,
  purchaseUrl,
  id,
}: FinvaBrickCommonProps & {
  /** `id` de la sección, para los botones que bajan al package (FIN-154). */
  id?: string;
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const containerId = safeContainerId('finva-checkout', useId());

  // Los callbacks leen siempre los props actuales sin re-montar el brick.
  const propsRef = useRef({ price, motorcycle });
  propsRef.current = { price, motorcycle };

  useEffect(() => {
    let cancelled = false;
    let controller: FinvaBrickController | null = null;

    createFinvaInstance()
      .then((finva) => {
        if (cancelled) return;
        controller = finva.bricks().create('application', containerId, {
          initialization: {
            mode: 'embedded',
            product: buildFinvaProduct(motorcycle, price, suggestedDownPayment, months),
          },
          customization: { theme: 'light', primaryColor: '#37b24d' },
          analytics: merchantAnalytics(),
          callbacks: buildFinvaCallbacks(motorcycle, price, () => {
            if (cancelled) return;
            setStatus('ready');
            track('view_product', { motorcycleId: motorcycle.id, tab: 'finva_brick' });
          }),
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('[FinvaCheckout]', error);
        setStatus('error');
      });

    return () => {
      cancelled = true;
      controller?.unmount();
      controller = null;
    };
  }, [
    containerId,
    price,
    suggestedDownPayment,
    months,
    motorcycle,
  ]);

  // El esqueleto tapa el iframe, así que no puede depender solo de `onReady`
  // (FIN-123: a veces no llega). En cuanto el iframe manda su primer
  // `finva:resize`, ya está pintando el package: se quita el esqueleto.
  useEffect(() => {
    if (status !== 'loading') return;
    function onMessage(event: MessageEvent) {
      const iframe = document.getElementById(containerId)?.querySelector('iframe');
      if (!iframe || event.source !== iframe.contentWindow) return;
      const data = event.data as { type?: unknown } | null;
      if (data?.type === 'finva:resize') setStatus((s) => (s === 'loading' ? 'ready' : s));
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [containerId, status]);

  const whatsappHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
    `Hola, quiero comprar la ${motorcycle.name}.`
  )}`;

  return (
    <section id={id} className="finva-checkout" aria-label="Compra tu moto">
      {status === 'error' ? (
        <div className="finva-checkout__fallback">
          <p>
            No pudimos cargar el formulario de compra. Vuelve a intentarlo o escríbenos y lo
            hacemos contigo.
          </p>
          <div className="finva-checkout__fallback-actions">
            {purchaseUrl ? (
              <a className="btn green" href={purchaseUrl} target="_blank" rel="noopener noreferrer">
                Iniciar compra con un agente
              </a>
            ) : null}
            <a className="btn light" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <div className="finva-checkout__frame">
          <div id={containerId} className="finva-checkout__mount" />
          {status === 'loading' ? <FinvaCheckoutSkeleton /> : null}
        </div>
      )}
    </section>
  );
}

/**
 * Esqueleto con la forma del package (pago → calculadora) para que el cambio a
 * la calculadora real no se sienta como salto. Solo decorativo: el texto para
 * lectores de pantalla es «Cargando opciones de compra…».
 */
function FinvaCheckoutSkeleton() {
  return (
    <div className="finva-checkout__loading" role="status">
      <span className="finva-checkout__sr">Cargando opciones de compra…</span>
      <div className="finva-skel" aria-hidden>
        <span className="finva-skel__line finva-skel__line--title" />
        <span className="finva-skel__tabs" />
        <span className="finva-skel__line finva-skel__line--price" />
      </div>
      <div className="finva-skel finva-skel--grow" aria-hidden>
        <span className="finva-skel__line finva-skel__line--title" />
        <span className="finva-skel__line finva-skel__line--short" />
        <span className="finva-skel__bar" />
        <span className="finva-skel__field" />
        <span className="finva-skel__field finva-skel__field--tall" />
        <span className="finva-skel__button" />
      </div>
    </div>
  );
}

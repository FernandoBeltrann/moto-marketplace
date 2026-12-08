/**
 * FIN-186: eventos estándar del pixel de TikTok.
 *
 * Salen en los mismos momentos que los de Meta (`lib/ads/events.ts`) y con el
 * mismo `event_id`, para que la copia por servidor de la Parte 2 se
 * deduplique. Solo eventos estándar: los eventos internos del sitio
 * (`track()` en lib/analytics.ts) no van a TikTok.
 *
 * Formato de los parámetros: el del código de ejemplo de TikTok Events
 * Manager (`contents`, `value`, `currency`, `search_string`, `{ event_id }`).
 *
 * Parte 2: `ViewContent`, `Contact` e `InitiateCheckout` también van a
 * `/api/tiktok/event`, que los reenvía por Events API con el mismo
 * `event_id` (lib/tiktok/events-api.ts); TikTok se queda con uno.
 *
 * Sin `NEXT_PUBLIC_TIKTOK_PIXEL_ID` no hace nada. Sin datos personales.
 * Sin imports de `@/`: la puede copiar tal cual otro sitio (FIN-159).
 */

const PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID?.trim();

export type TikTokEventName = 'ViewContent' | 'Contact' | 'InitiateCheckout';

/** Lo mismo que se le da a Meta (`MetaCustomData`). */
export type TikTokSourceData = {
  content_ids?: string[];
  content_name?: string;
  value?: number;
  currency?: string;
};

type TikTokContent = {
  content_id: string;
  content_type: 'product';
  content_name?: string;
};

export type TikTokParams = {
  contents?: TikTokContent[];
  value?: number;
  currency?: string;
  search_string?: string;
};

type Ttq = {
  page: () => void;
  track: (event: string, params?: TikTokParams, options?: { event_id?: string }) => void;
};

/** Navegadores manejados por un programa (Puppeteer, Playwright, Selenium): no son visitas. */
function automatedBrowser(): boolean {
  try {
    return navigator.webdriver === true;
  } catch {
    return false;
  }
}

export function tiktokEnabled(): boolean {
  return !!PIXEL_ID && typeof window !== 'undefined' && !automatedBrowser();
}

/** `ttq` existe en cuanto corre el snippet del pixel; si aún no, se espera hasta 10 s. */
function withTtq(run: (ttq: Ttq) => void) {
  const current = (window as { ttq?: Ttq }).ttq;
  if (current) {
    run(current);
    return;
  }
  const started = Date.now();
  const timer = window.setInterval(() => {
    const ready = (window as { ttq?: Ttq }).ttq;
    if (ready) {
      window.clearInterval(timer);
      run(ready);
    } else if (Date.now() - started > 10_000) {
      window.clearInterval(timer);
    }
  }, 100);
}

/** De los datos de Meta a los de TikTok (`contents` en vez de `content_ids`). */
export function tiktokParams(data: TikTokSourceData = {}): TikTokParams {
  const params: TikTokParams = {};
  const ids = (data.content_ids ?? []).filter(Boolean);
  if (ids.length) {
    params.contents = ids.map((id) => {
      const content: TikTokContent = { content_id: id, content_type: 'product' };
      if (data.content_name && ids.length === 1) content.content_name = data.content_name;
      return content;
    });
  }
  if (typeof data.value === 'number' && Number.isFinite(data.value) && data.value > 0) {
    params.value = data.value;
    params.currency = data.currency || 'MXN';
  }
  return params;
}

/** Vista de página: una por ruta (el snippet ya no la manda solo). */
export function tiktokPage() {
  if (!tiktokEnabled()) return;
  withTtq((ttq) => ttq.page());
}

const ENDPOINT = '/api/tiktok/event';
const TTCLID_RE = /^[A-Za-z0-9._~-]{1,1000}$/;

/** `ttclid` de la URL de esta página, si llegó de un anuncio de TikTok. */
function ttclidFromUrl(): string | undefined {
  try {
    const value = new URLSearchParams(window.location.search).get('ttclid')?.trim() ?? '';
    return TTCLID_RE.test(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function sendCopy(name: TikTokEventName, eventId: string, params: TikTokParams) {
  const body = JSON.stringify({
    event: name,
    event_id: eventId,
    page_url: `${window.location.origin}${window.location.pathname}`,
    properties: Object.keys(params).length ? params : undefined,
    ttclid: ttclidFromUrl(),
  });
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: 'application/json' }))) return;
  } catch {
    /* sigue con fetch */
  }
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'same-origin',
  }).catch(() => {
    /* la medición nunca rompe la página */
  });
}

/** Evento estándar con el mismo `event_id` que Meta, por pixel y por servidor. */
export function tiktokEvent(name: TikTokEventName, data: TikTokSourceData, eventId: string) {
  if (!tiktokEnabled()) return;
  const params = tiktokParams(data);
  withTtq((ttq) => ttq.track(name, params, { event_id: eventId }));
  sendCopy(name, eventId, params);
}

/** Búsqueda o filtro del catálogo (solo navegador, como en Meta). */
export function tiktokSearch(text: string) {
  const query = text.trim().slice(0, 200);
  if (!tiktokEnabled() || !query) return;
  withTtq((ttq) => ttq.track('Search', { search_string: query }));
}

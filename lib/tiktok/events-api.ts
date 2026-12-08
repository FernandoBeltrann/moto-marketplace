/**
 * FIN-186 (Parte 2): copia por servidor (Events API) de los eventos del pixel
 * de TikTok.
 *
 * El navegador dispara `ttq.track(evento, datos, { event_id })` y manda lo
 * mismo a `/api/tiktok/event`; aquí se reenvía a TikTok con el mismo nombre y
 * `event_id`, así TikTok se queda con uno si llegan los dos.
 *
 * - Solo `ViewContent`, `Contact` e `InitiateCheckout`: `Pageview` y `Search`
 *   van únicamente por navegador.
 * - Sin datos personales: el sitio no los tiene. Viajan la IP, el navegador,
 *   la cookie `_ttp` del pixel y el clic del anuncio (`ttclid`).
 * - Sin robots: el mismo filtro que la copia de Meta (FIN-149).
 * - El token vive solo en el servidor (`TIKTOK_EVENTS_API_TOKEN`, nunca
 *   `NEXT_PUBLIC_`). Sin pixel o sin token no se manda nada.
 *
 * Sin imports de `@/`: se puede copiar a otro sitio (FIN-159) junto con
 * `lib/meta/capi.ts`.
 */
import { cleanSourceUrl, clientIp, isRobotUserAgent, readCookie } from '../meta/capi';

export const TIKTOK_SERVER_EVENTS = ['ViewContent', 'Contact', 'InitiateCheckout'] as const;
export type TikTokServerEventName = (typeof TIKTOK_SERVER_EVENTS)[number];

export const TIKTOK_EVENTS_URL = 'https://business-api.tiktok.com/open_api/v1.3/event/track/';

export type TikTokContent = { content_id: string; content_type: 'product'; content_name?: string };

export type TikTokProperties = {
  contents?: TikTokContent[];
  value?: number;
  currency?: 'MXN';
};

export type TikTokEventBody = {
  event: TikTokServerEventName;
  event_id: string;
  page_url: string;
  properties?: TikTokProperties;
  /** Clic del anuncio que trae la URL de la página, por si el pixel no dejó su cookie. */
  ttclid?: string;
};

export type TikTokEventsConfig = {
  pixelCode?: string;
  token?: string;
  testEventCode?: string;
  /** Hosts aceptados en `page_url` (sin `www.`). */
  allowedHosts: string[];
};

const EVENT_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
/** TikTok: hasta 1,000 caracteres; recortarlo lo rompe. */
export const TTCLID_RE = /^[A-Za-z0-9._~-]{1,1000}$/;
/** La cookie `ttclid` del pixel es `<ttclid>.<ms en que llegó>`; TikTok quiere solo el clic. */
const TTCLID_COOKIE_RE = /^([A-Za-z0-9._~-]{1,1000})\.\d{13}$/;
const TTP_RE = /^[A-Za-z0-9._~-]{1,256}$/;

export function tiktokConfigFromEnv(env: Record<string, string | undefined> = process.env): TikTokEventsConfig {
  const hosts = (env.TIKTOK_EVENTS_ALLOWED_HOSTS || env.META_CAPI_ALLOWED_HOSTS || 'motoclick.mx')
    .split(',')
    .map((h) => h.trim().toLowerCase().replace(/^www\./, ''))
    .filter(Boolean);
  return {
    pixelCode: (env.TIKTOK_PIXEL_ID || env.NEXT_PUBLIC_TIKTOK_PIXEL_ID)?.trim() || undefined,
    token: env.TIKTOK_EVENTS_API_TOKEN?.trim() || undefined,
    testEventCode: env.TIKTOK_EVENTS_TEST_EVENT_CODE?.trim() || undefined,
    allowedHosts: hosts,
  };
}

function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/\s+/g, ' ').trim().slice(0, max);
  return text || undefined;
}

export function cleanProperties(value: unknown): TikTokProperties | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = value as Record<string, unknown>;
  const out: TikTokProperties = {};
  if (Array.isArray(raw.contents)) {
    const contents: TikTokContent[] = [];
    for (const item of raw.contents.slice(0, 5)) {
      if (!item || typeof item !== 'object') continue;
      const id = cleanText((item as Record<string, unknown>).content_id, 100);
      if (!id) continue;
      const content: TikTokContent = { content_id: id, content_type: 'product' };
      const name = cleanText((item as Record<string, unknown>).content_name, 200);
      if (name) content.content_name = name;
      contents.push(content);
    }
    if (contents.length) out.contents = contents;
  }
  if (typeof raw.value === 'number' && Number.isFinite(raw.value) && raw.value > 0 && raw.value < 10_000_000) {
    out.value = Math.round(raw.value * 100) / 100;
    out.currency = 'MXN';
  }
  return Object.keys(out).length ? out : undefined;
}

/** Valida lo que manda el navegador; `null` si no es un evento aceptable. */
export function parseTikTokEventBody(value: unknown, allowedHosts: string[]): TikTokEventBody | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const name = raw.event;
  if (typeof name !== 'string' || !(TIKTOK_SERVER_EVENTS as readonly string[]).includes(name)) return null;
  if (typeof raw.event_id !== 'string' || !EVENT_ID_RE.test(raw.event_id)) return null;
  const pageUrl = cleanSourceUrl(raw.page_url, allowedHosts);
  if (!pageUrl) return null;
  const body: TikTokEventBody = { event: name as TikTokServerEventName, event_id: raw.event_id, page_url: pageUrl };
  const properties = cleanProperties(raw.properties);
  if (properties) body.properties = properties;
  if (typeof raw.ttclid === 'string' && TTCLID_RE.test(raw.ttclid)) body.ttclid = raw.ttclid;
  return body;
}

/** El clic guardado por el pixel, sin la hora que le agrega al final. */
export function ttclidFromCookie(value: string | undefined): string | undefined {
  const match = value ? TTCLID_COOKIE_RE.exec(value.trim()) : null;
  return match ? match[1] : undefined;
}

/**
 * Evento para Events API. `ttp` sale de la cookie `_ttp` del pixel (entera,
 * como la manda el pixel); `ttclid` de la cookie `ttclid` del pixel o, si no
 * está, del que traía la URL de la página.
 */
export function buildTikTokServerEvent(
  body: TikTokEventBody,
  request: { headers: Headers },
  now: Date = new Date()
): Record<string, unknown> {
  const cookies = request.headers.get('cookie');
  const user: Record<string, string> = {};
  const ttclid = ttclidFromCookie(readCookie(cookies, 'ttclid')) ?? body.ttclid;
  if (ttclid) user.ttclid = ttclid;
  const ttp = readCookie(cookies, '_ttp');
  if (ttp && TTP_RE.test(ttp)) user.ttp = ttp;
  const ip = clientIp(request.headers);
  if (ip) user.ip = ip;
  const userAgent = request.headers.get('user-agent')?.trim().slice(0, 512);
  if (userAgent) user.user_agent = userAgent;

  const event: Record<string, unknown> = {
    event: body.event,
    event_time: Math.floor(now.getTime() / 1000),
    event_id: body.event_id,
    user,
    page: { url: body.page_url },
  };
  if (body.properties) event.properties = body.properties;
  return event;
}

type Fetcher = (url: string, init: RequestInit) => Promise<{ ok: boolean; status: number; text: () => Promise<string> }>;

/** Manda un evento; nunca lanza (la medición no rompe la página). */
export async function sendTikTokServerEvent(
  event: Record<string, unknown>,
  config: TikTokEventsConfig,
  fetcher: Fetcher = fetch
): Promise<{ sent: boolean; status?: number; code?: number }> {
  if (!config.pixelCode || !config.token) return { sent: false };
  const payload: Record<string, unknown> = {
    event_source: 'web',
    event_source_id: config.pixelCode,
    data: [event],
  };
  if (config.testEventCode) payload.test_event_code = config.testEventCode;
  try {
    const res = await fetcher(TIKTOK_EVENTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Access-Token': config.token },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    const text = await res.text().catch(() => '');
    let code: number | undefined;
    try {
      const parsed = JSON.parse(text) as { code?: unknown };
      code = typeof parsed.code === 'number' ? parsed.code : undefined;
    } catch {
      code = undefined;
    }
    // TikTok responde 200 también a los errores; el resultado real es `code` (0 = bien).
    const sent = res.ok && code === 0;
    if (!sent) console.warn('[tiktok-events] TikTok rechazó el evento', event.event, res.status, text.slice(0, 300));
    return { sent, status: res.status, code };
  } catch (error) {
    console.warn('[tiktok-events] no se pudo mandar el evento', event.event, (error as Error).name);
    return { sent: false };
  }
}

/** Route handler completo: valida, deja fuera a los robots, arma y reenvía. Responde 204 siempre que el cuerpo sea válido. */
export async function handleTikTokEventRequest(
  request: Request,
  config: TikTokEventsConfig = tiktokConfigFromEnv(),
  fetcher?: Fetcher
): Promise<Response> {
  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > 4096) return new Response(null, { status: 413 });
    raw = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const body = parseTikTokEventBody(raw, config.allowedHosts);
  if (!body) return new Response(null, { status: 400 });
  const userAgent = request.headers.get('user-agent');
  if (isRobotUserAgent(userAgent)) {
    console.info('[tiktok-events] robot omitido', body.event, (userAgent ?? '').slice(0, 160));
    return new Response(null, { status: 204 });
  }
  await sendTikTokServerEvent(buildTikTokServerEvent(body, request), config, fetcher);
  return new Response(null, { status: 204 });
}

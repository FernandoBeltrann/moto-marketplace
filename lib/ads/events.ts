/**
 * Eventos de anuncios del sitio: Meta (pixel + copia por servidor, FIN-151) y
 * TikTok (pixel, FIN-186), en el mismo momento y con el mismo id.
 *
 * Los componentes llaman aquí, no a cada pixel por separado, para que un
 * evento nuevo llegue a las dos plataformas.
 */
import {
  metaBrowserEvent,
  metaEvent,
  newEventId,
  type MetaCustomData,
  type MetaServerEventName,
} from '@/lib/meta/pixel';
import { tiktokEvent, tiktokPage, tiktokSearch } from '@/lib/tiktok/pixel';

const EVENT_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

/** Devuelve el id usado (el del package si llegó uno válido). */
export function adEvent(name: MetaServerEventName, data: MetaCustomData = {}, eventId?: string): string {
  const id =
    metaEvent(name, data, eventId) ?? (eventId && EVENT_ID_RE.test(eventId) ? eventId : newEventId());
  if (name === 'PageView') tiktokPage();
  else tiktokEvent(name, data, id);
  return id;
}

/** Búsqueda o filtro del catálogo: solo navegador en las dos plataformas. */
export function adSearch(text: string) {
  const query = text.trim();
  if (!query) return;
  metaBrowserEvent('Search', { search_string: query });
  tiktokSearch(query);
}

'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { adEvent } from '@/lib/ads/events';
import { isWhatsappHref, motoSlugFromPath } from '@/lib/meta/pixel';

/**
 * FIN-151 / FIN-186: vista de página en cada cambio de ruta (los snippets de
 * Meta y TikTok ya no la mandan solos) y `Contact` en cualquier clic a
 * WhatsApp del sitio, para Meta y TikTok. Los clics dentro del package llegan
 * aparte, por `finva:event` (lib/finva/brick.ts).
 */
export function AdPixelEvents() {
  const pathname = usePathname();

  useEffect(() => {
    adEvent('PageView');
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const link = target?.closest?.('a');
      if (!link || !isWhatsappHref(link.getAttribute('href'))) return;
      const slug = motoSlugFromPath(window.location.pathname);
      adEvent('Contact', slug ? { content_ids: [slug] } : {});
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}

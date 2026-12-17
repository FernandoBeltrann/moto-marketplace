import { getMotorcycles } from '@/lib/catalog';
import { buildLlmsTxt } from '@/lib/llms-txt';
import type { Motorcycle } from '@/types/motorcycle';

/**
 * /llms.txt para asistentes de IA (ChatGPT, Perplexity…). El texto lo arma
 * `buildLlmsTxt` con lo que el sitio ya publica y el catálogo vigente. Estático
 * con ISR de 1 hora, como el sitemap.
 */
export const dynamic = 'force-static';
export const revalidate = 3600;

export async function GET() {
  let motos: Motorcycle[] = [];
  try {
    motos = await getMotorcycles();
  } catch {
    // Si el catálogo falla, igual se publica qué es MotoClick y sus páginas.
    motos = [];
  }
  return new Response(buildLlmsTxt(motos, new Date()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

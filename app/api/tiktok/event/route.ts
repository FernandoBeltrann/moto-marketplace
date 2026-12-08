/**
 * FIN-186: copia por servidor de los eventos del pixel de TikTok (ver lib/tiktok/events-api.ts).
 */
import { handleTikTokEventRequest } from '@/lib/tiktok/events-api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleTikTokEventRequest(request);
}

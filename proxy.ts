import { NextResponse, type NextRequest } from 'next/server';
import { motorcycleSeed } from '@/data/motorcycle-seed';
import { createServiceSupabase } from '@/lib/supabase/server';
import { resolveModelUrl } from '@/lib/catalog-format';

/**
 * FIN-235: las URLs con año que ya no aplican (año más nuevo o despublicado)
 * redirigen con 308 a la URL del modelo CON sus parámetros (utm, gclid, fbclid).
 *
 * Va aquí y no en la página porque la ficha es ISR: leer `searchParams` en ella
 * truena en `next start` (DYNAMIC_SERVER_USAGE → 500), y una redirección
 * renderizada se guardaría en la caché con los parámetros del primer visitante.
 * El proxy corre en cada petición, antes de la caché.
 */

type Row = { id: string; brand: string; slug: string; year: number };

const TTL_MS = 60_000;
let memo: { at: number; list: Row[] } | null = null;

async function publishedSlugs(): Promise<Row[]> {
  if (memo && Date.now() - memo.at < TTL_MS) return memo.list;
  let list: Row[];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    list = motorcycleSeed.map((m) => ({ id: m.id, brand: m.brand, slug: m.slug, year: m.year }));
  } else {
    const { data, error } = await createServiceSupabase()
      .from(process.env.SUPABASE_MOTORCYCLES_TABLE || 'motorcycles')
      .select('id, brand, slug, year')
      .eq('published', true);
    if (error) throw error;
    list = (data ?? []).map((r) => ({
      id: String(r.id),
      brand: String(r.brand ?? ''),
      slug: String(r.slug ?? ''),
      year: Number(r.year) || 0,
    }));
  }
  memo = { at: Date.now(), list };
  return list;
}

export async function proxy(request: NextRequest) {
  const [, , brand, slug] = request.nextUrl.pathname.split('/');
  // Solo las URLs con año al final pueden redirigir; el resto pasa directo.
  if (!brand || !slug || !/-(19|20)\d{2}$/.test(slug)) return NextResponse.next();
  try {
    const { redirectTo } = resolveModelUrl(await publishedSlugs(), brand, slug);
    if (!redirectTo) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = redirectTo; // `search` (utm, gclid, fbclid…) se queda tal cual
    return NextResponse.redirect(url, 308);
  } catch (error) {
    console.error('[proxy] catálogo no disponible; la página decide', error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: '/motos/:brand/:slug',
};

import Link from 'next/link';
import { brandPath, getBrandsCached } from '@/lib/catalog';

type Props = {
  /** Segmento de URL de la marca que ya se está viendo (no se enlaza a sí misma). */
  current?: string;
  /** `chips`: fila de botones (home, catálogo, marca). `footer`: lista del pie de página. */
  variant?: 'chips' | 'footer';
  label?: string;
};

/**
 * Enlaces a las páginas de marca (/motos/[marca]). Están en el footer de todo el
 * sitio, en el home y en el catálogo para que Google llegue a las páginas de
 * marca y, desde ellas, a las fichas nuevas (en dic 2026 varias seguían
 * «Descubierta: actualmente sin indexar»). Si el catálogo falla, no pinta nada
 * en vez de tumbar la página.
 */
export async function BrandLinks({ current, variant = 'chips', label = 'Motos por marca' }: Props) {
  let brands: string[] = [];
  try {
    brands = await getBrandsCached();
  } catch {
    return null;
  }
  const list = brands.filter((b) => brandPath(b) !== current);
  if (list.length === 0) return null;

  if (variant === 'footer') {
    return (
      <nav aria-label={label} className="footer-brands">
        <p className="footer-brands__title">{label}</p>
        <ul>
          {list.map((b) => (
            <li key={b}>
              <Link href={`/motos/${brandPath(b)}`}>Motos {b}</Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label={label}>
      <ul className="brand-links">
        {list.map((b) => (
          <li key={b}>
            <Link className="brand-links__item" href={`/motos/${brandPath(b)}`}>
              Motos {b}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

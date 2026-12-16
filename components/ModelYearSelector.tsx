import Link from 'next/link';
import type { Motorcycle } from '@/types/motorcycle';
import { cashPrice, formatMXN, modelPath, productPath } from '@/lib/catalog-format';

/**
 * «Año modelo: 2027 · 2026» en la ficha cuando el mismo modelo está publicado en
 * más de un año. El más nuevo vive en la URL del modelo (sin año); los demás en
 * su URL con año, que apunta su canonical a la del modelo. Son enlaces normales:
 * la ficha sigue siendo estática y cada año trae su precio, su ficha técnica y
 * su id para la solicitud.
 */
export function ModelYearSelector({ group, current }: { group: Motorcycle[]; current: Motorcycle }) {
  if (group.length < 2) return null;
  return (
    <nav className="year-selector" aria-label="Año del modelo">
      <span className="year-selector__label">Año modelo</span>
      <ul>
        {group.map((m, i) => {
          const href = i === 0 ? modelPath(m) : productPath(m);
          const active = m.id === current.id;
          return (
            <li key={m.id}>
              <Link
                href={href}
                className={`year-selector__item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <strong>{m.year}</strong>
                <span>{formatMXN(cashPrice(m))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

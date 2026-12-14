/**
 * FIN-194: orden fijo de la «Ficha rápida».
 *
 * Postgres guarda `specs` como jsonb y reordena sus llaves (por largo y luego
 * alfabético), así que el sitio las ordena con esta lista antes de mostrarlas.
 * Las llaves que no están en la lista van al final, en orden alfabético, para
 * que no se pierda ningún dato si alguien agrega una nueva en el CMS.
 */

export type SpecEntry = [label: string, value: string];

/** Orden de la ficha. Cada lugar acepta sus sinónimos (Par/Torque, Llantas/Ruedas, Peso en vacío/Peso). */
export const SPEC_ORDER: ReadonlyArray<ReadonlyArray<string>> = [
  ["Motor"],
  ["Potencia"],
  ["Par", "Torque"],
  ["Transmisión"],
  ["Alimentación"],
  ["Enfriamiento"],
  ["Velocidad máxima"],
  ["Rendimiento"],
  ["Tanque"],
  ["Frenos"],
  ["Suspensión"],
  ["Llantas", "Ruedas"],
  ["Altura del asiento"],
  ["Altura al piso"],
  ["Peso en vacío", "Peso"],
  ["Modos de manejo"],
  ["Conectividad"],
  ["Equipamiento"],
  ["Colores"],
  ["Uso"],
  ["Enfoque"],
];

/** Lo que se ve al cargar la ficha (si falta alguno, se completa con los siguientes del orden). */
export const FEATURED_SPECS: ReadonlyArray<string> = [
  "Motor",
  "Potencia",
  "Transmisión",
  "Frenos",
  "Rendimiento",
  "Altura del asiento",
];

export const FEATURED_COUNT = FEATURED_SPECS.length;

const norm = (key: string) =>
  key.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

const RANK = new Map<string, number>();
SPEC_ORDER.forEach((names, i) => names.forEach((n) => RANK.set(norm(n), i)));

/** Lugar de la llave en SPEC_ORDER; -1 si no está. Ignora mayúsculas y acentos. */
export function specRank(key: string): number {
  return RANK.get(norm(key)) ?? -1;
}

/** Entradas de la ficha en el orden fijo; las desconocidas al final, alfabéticas. */
export function orderSpecs(specs: Record<string, string> | null | undefined): SpecEntry[] {
  const entries = Object.entries(specs ?? {}).filter(
    ([k, v]) => k.trim() !== "" && String(v ?? "").trim() !== "",
  ) as SpecEntry[];
  return entries.sort(([a], [b]) => {
    const ra = specRank(a);
    const rb = specRank(b);
    if (ra !== -1 && rb !== -1) return ra - rb || a.localeCompare(b, "es");
    if (ra !== -1) return -1;
    if (rb !== -1) return 1;
    return a.localeCompare(b, "es");
  });
}

/**
 * Parte la ficha ordenada en lo que se ve al cargar y lo que va en «Ver ficha completa».
 * Con 6 datos o menos no hay parte oculta.
 */
export function splitSpecs(ordered: SpecEntry[]): { featured: SpecEntry[]; extra: SpecEntry[] } {
  if (ordered.length <= FEATURED_COUNT) return { featured: ordered, extra: [] };
  const wanted = new Set(FEATURED_SPECS.map((k) => specRank(k)));
  const picked = new Set<number>();
  ordered.forEach(([k], i) => {
    if (picked.size < FEATURED_COUNT && wanted.has(specRank(k))) picked.add(i);
  });
  for (let i = 0; i < ordered.length && picked.size < FEATURED_COUNT; i++) picked.add(i);
  return {
    featured: ordered.filter((_, i) => picked.has(i)),
    extra: ordered.filter((_, i) => !picked.has(i)),
  };
}

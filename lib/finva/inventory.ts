/**
 * Existencias por sucursal y color para la ficha de una moto (FIN-181).
 *
 * El distribuidor carga su inventario en el portal de Finva. Aquí solo se lee
 * dónde hay una moto y en qué colores, y la promoción de tarjeta vigente; nunca
 * cantidades. Se muestran solo sucursales del comercio (`FINVA_HOLDING`), las
 * mismas donde el package deja comprar.
 *
 * Apagado por defecto: `FINVA_INVENTORY_ENABLED=true` lo enciende. Cualquier
 * falla devuelve `null` y la ficha se pinta igual que siempre.
 *
 * Las consultas se guardan `REVALIDATE_SECONDS` (lo mismo que la ficha), para
 * que la página siga saliendo de caché.
 */
import { authHeaders, baseUrl, getHolding } from './client';

const REVALIDATE_SECONDS = 120;
/** Más sucursales que estas se resumen como «y N más». */
export const MAX_STORES_SHOWN = 6;

type AvailabilityColor = { color: string; from_warehouse: boolean };
type AvailabilityStep = { installments: number; min_down_payment_pct: number };
type AvailabilityStore = {
  sucursal_id: number;
  nombre: string;
  accepts_card: boolean;
  colors: AvailabilityColor[];
  promotion: { steps: AvailabilityStep[] } | null;
};
export type Availability = {
  stores: AvailabilityStore[];
  tracked_sucursal_ids?: number[];
};

export type StockStore = {
  id: number;
  nombre: string;
  colors: string[];
  acceptsCard: boolean;
};

export type StockSummary = {
  stores: StockStore[];
  /** Todos los colores disponibles, sin repetir. */
  colors: string[];
  /** Meses sin intereses con tarjeta sin dar enganche (0 = no hay). */
  cardMonths: number;
  /** El plazo sin intereses más largo, dando enganche (0 = no hay otro mayor). */
  cardMonthsWithDownPayment: number;
};

export function isInventoryEnabled(): boolean {
  const raw = (process.env.FINVA_INVENTORY_ENABLED || '').trim().toLowerCase();
  return raw === 'true' || raw === '1' || raw === 'on';
}

/**
 * Lo que la ficha dice de las existencias. `null` cuando no hay nada que decir:
 * ninguna sucursal del comercio lleva inventario de esa marca, o ninguna tiene
 * la moto hoy (la moto se puede pedir igual; no se anuncia que falta).
 */
export function summarizeStock(
  availability: Availability | null,
  merchantStoreIds: ReadonlySet<number>
): StockSummary | null {
  if (!availability) return null;
  const tracked = (availability.tracked_sucursal_ids ?? []).some((id) => merchantStoreIds.has(id));
  if (!tracked) return null;
  const here = (availability.stores ?? []).filter(
    (s) => merchantStoreIds.has(s.sucursal_id) && s.colors.length > 0
  );
  if (here.length === 0) return null;

  const colors: string[] = [];
  for (const store of here) {
    for (const c of store.colors) {
      if (c.color && !colors.includes(c.color)) colors.push(c.color);
    }
  }
  const steps = here.filter((s) => s.accepts_card).flatMap((s) => s.promotion?.steps ?? []);
  const cardMonths = Math.max(
    0,
    ...steps.filter((s) => s.min_down_payment_pct <= 0).map((s) => s.installments)
  );
  const longest = Math.max(0, ...steps.map((s) => s.installments));
  return {
    stores: here.map((s) => ({
      id: s.sucursal_id,
      nombre: s.nombre,
      colors: s.colors.map((c) => c.color).filter(Boolean),
      acceptsCard: s.accepts_card,
    })),
    colors,
    cardMonths: cardMonths > 1 ? cardMonths : 0,
    cardMonthsWithDownPayment: longest > cardMonths && longest > 1 ? longest : 0,
  };
}

async function cachedGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${baseUrl()}${path}`, {
      headers: authHeaders(),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Las existencias de una moto en las sucursales del comercio, o `null` si no hay qué mostrar. */
export async function getStockSummary(moto: {
  brand: string;
  finvaMotorcycleId?: number | null;
}): Promise<StockSummary | null> {
  if (!isInventoryEnabled() || !moto.finvaMotorcycleId || moto.finvaMotorcycleId <= 0) return null;
  const [availability, stores] = await Promise.all([
    cachedGet<Availability>(`/inventory/availability?motorcycle_id=${moto.finvaMotorcycleId}`),
    cachedGet<{ stores_data?: { id: number; active?: boolean }[] } | { id: number; active?: boolean }[]>(
      `/get_stores?brand=${encodeURIComponent(moto.brand)}&holding=${encodeURIComponent(getHolding())}`
    ),
  ]);
  if (!availability || !stores) return null;
  const list = Array.isArray(stores) ? stores : (stores.stores_data ?? []);
  const mine = new Set(list.filter((s) => s.active !== false).map((s) => s.id));
  return summarizeStock(availability, mine);
}

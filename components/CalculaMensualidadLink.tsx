'use client';

import type { ReactNode } from 'react';
import { track } from '@/lib/analytics';

/**
 * FIN-154: botón que baja al package de la ficha (`#compra`). Es un enlace de
 * ancla, así que funciona aunque el JS no haya cargado; el clic solo agrega el
 * evento para medir cuánta gente llega al package por aquí.
 */
export function CalculaMensualidadLink({
  targetId,
  motorcycleId,
  location,
  className = 'btn green',
  tabIndex,
  children = 'Calcula tu mensualidad',
}: {
  targetId: string;
  motorcycleId: string;
  /** Dónde está el botón: `ficha_resumen` (bajo el nombre) o `ficha_barra` (barra fija). */
  location: 'ficha_resumen' | 'ficha_barra';
  className?: string;
  tabIndex?: number;
  children?: ReactNode;
}) {
  return (
    <a
      className={className}
      href={`#${targetId}`}
      tabIndex={tabIndex}
      onClick={() => track('click_calcula_mensualidad', { motorcycleId, location })}
    >
      {children}
    </a>
  );
}

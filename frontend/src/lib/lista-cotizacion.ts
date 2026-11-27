/**
 * Lista de cotización compartida por todo el sitio (catálogos y páginas de producto).
 * Se guarda en localStorage, así que se conserva al cambiar de página; se envía por WhatsApp.
 * Solo para el navegador: en el build (SSR) la lista está vacía.
 */
import { useCallback, useEffect, useState } from 'react';
import { conCategoria } from './seo';

export interface ItemLista {
  /** Identificador único (clave del SKU o id del artículo de acero). */
  id: string;
  nombre: string;
  /** Medida o clave que va entre paréntesis en el mensaje. */
  medida: string;
  norma?: string;
  /** Categoría para el bloque de respond.io. */
  categoria?: string;
  cantidad: number;
  /** Peso de una pieza o tramo en kg, si se conoce. */
  pesoKg?: number | null;
  /** "Tramo de 6.1 m" / "Pieza de 20'": define cómo se nombra la unidad en el mensaje. */
  etiquetaPieza?: string;
  href?: string;
}

const CLAVE = 'af-lista-cotizacion-v1';
const EVENTO = 'af-lista-cambio';
const MAX = 9999;

export const kg = (n: number) => n.toLocaleString('es-MX', { maximumFractionDigits: 2 });

function leer(): ItemLista[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && x.cantidad > 0) : [];
  } catch {
    return [];
  }
}

function guardar(items: ItemLista[]) {
  try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch { /* modo privado o sin espacio */ }
  window.dispatchEvent(new CustomEvent(EVENTO));
}

/** "tramo de 6.1 m" / "tramos de 6.1 m"; si no hay largo, "pieza(s)". */
export function unidadPieza(item: Pick<ItemLista, 'etiquetaPieza'>, n: number): string {
  const etiqueta = item.etiquetaPieza ?? '';
  const largo = etiqueta.match(/^(?:Tramo|Pieza) de (.+)$/)?.[1];
  const base = largo && etiqueta.startsWith('Tramo') ? 'tramo' : 'pieza';
  return `${base}${n === 1 ? '' : 's'}${largo ? ` de ${largo}` : ''}`;
}

export function describirItem(item: ItemLista): string {
  return `${item.nombre} (${item.medida}${item.norma ? `, ${item.norma}` : ''})`;
}

export function renglonItem(item: ItemLista): string {
  const n = item.cantidad;
  const peso = item.pesoKg ?? null;
  return `${n} ${unidadPieza(item, n)} de ${describirItem(item)}${peso !== null ? `, aprox. ${kg(peso * n)} kg` : ''}`;
}

export function pesoTotal(items: ItemLista[]): number | null {
  return items.length && items.every((i) => i.pesoKg != null)
    ? items.reduce((t, i) => t + (i.pesoKg ?? 0) * i.cantidad, 0)
    : null;
}

/** Mensaje de WhatsApp de toda la lista, con el bloque de respond.io (lib/seo.ts). */
export function mensajeLista(items: ItemLista[]): string {
  const total = pesoTotal(items);
  return conCategoria(
    [
      'Hola, quiero cotizar estos productos:',
      ...items.map((i) => `- ${renglonItem(i)}`),
      total !== null ? `Peso aproximado total: ${kg(total)} kg` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    ...items.map((i) => i.categoria),
  );
}

/** Hook: la lista actual y funciones para cambiarla. Se sincroniza entre islas y pestañas. */
export function useListaCotizacion() {
  const [items, setItems] = useState<ItemLista[]>([]);

  useEffect(() => {
    const actualizar = () => setItems(leer());
    actualizar();
    const alCambiarOtraPestana = (e: StorageEvent) => { if (e.key === CLAVE) actualizar(); };
    window.addEventListener(EVENTO, actualizar);
    window.addEventListener('storage', alCambiarOtraPestana);
    return () => {
      window.removeEventListener(EVENTO, actualizar);
      window.removeEventListener('storage', alCambiarOtraPestana);
    };
  }, []);

  /** Pone la cantidad de un artículo (0 lo quita). Si no estaba, lo agrega con los datos de `item`. */
  const fijar = useCallback((item: Omit<ItemLista, 'cantidad'>, cantidad: number) => {
    const actuales = leer();
    const n = Math.min(Math.max(Math.round(cantidad), 0), MAX);
    const resto = actuales.filter((i) => i.id !== item.id);
    const i = actuales.findIndex((x) => x.id === item.id);
    if (n <= 0) guardar(resto);
    else if (i >= 0) guardar(actuales.map((x) => (x.id === item.id ? { ...x, ...item, cantidad: n } : x)));
    else guardar([...actuales, { ...item, cantidad: n }]);
  }, []);

  const vaciar = useCallback(() => guardar([]), []);
  const cantidad = useCallback((id: string) => items.find((i) => i.id === id)?.cantidad ?? 0, [items]);

  return { items, fijar, vaciar, cantidad };
}

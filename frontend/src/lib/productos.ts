import { obtenerProductosSupabase } from './supabase-productos';
import { obtenerCatalogoWeb } from './catalogo-web';
import type { Producto } from './types';

const SUPABASE_URL = (import.meta.env.SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '');
/* trim(): una clave pegada con salto de línea rompe la cabecera de la petición. */
const SUPABASE_ANON_KEY = (import.meta.env.SUPABASE_ANON_KEY as string | undefined)?.trim();
export const SUPABASE_PRODUCTS_TABLE =
  (import.meta.env.SUPABASE_PRODUCTS_TABLE as string | undefined)?.trim() || 'MASTER_PRODUCTOS';

/*
 * De dónde sale el catálogo:
 *   legacy (por defecto) → tabla vieja MASTER_PRODUCTOS, una página por SKU.
 *   master               → MASTER_PRODUCTOS_WEB (vistas web_*): solo productos listos para web,
 *                          una página por grupo de medidas con selectores (lib/catalogo-web.ts).
 */
export const CATALOGO_FUENTE: 'legacy' | 'master' =
  (import.meta.env.CATALOGO_FUENTE as string | undefined)?.trim().toLowerCase() === 'master' ? 'master' : 'legacy';
export const usaMaster = CATALOGO_FUENTE === 'master';

/* Cada página y cada getStaticPaths piden el catálogo: se descarga una sola vez por build. */
let pendiente: Promise<Producto[]> | null = null;

export function obtenerProductos(): Promise<Producto[]> {
  if (usaMaster) {
    pendiente ??= obtenerCatalogoWeb().then((c) => c.productos);
    return pendiente;
  }
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return Promise.resolve([]);

  pendiente ??= obtenerProductosSupabase({
    url: SUPABASE_URL,
    clavePublica: SUPABASE_ANON_KEY,
    tabla: SUPABASE_PRODUCTS_TABLE,
  }).catch((error) => {
    /* Si Supabase falla, el sitio se publica con el catálogo vacío en lugar de romper el build. */
    console.warn(`[productos] No se pudo leer Supabase, catálogo vacío: ${error instanceof Error ? error.message : error}`);
    return [];
  });

  return pendiente;
}

/** Categorías únicas del catálogo, ordenadas. Reutiliza la misma descarga. */
export async function obtenerCategorias(): Promise<string[]> {
  const productos = await obtenerProductos();
  return [...new Set(productos.map((p) => String(p.Categoria ?? '').trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
}

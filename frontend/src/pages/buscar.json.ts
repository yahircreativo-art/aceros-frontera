import type { APIRoute } from 'astro';
import { obtenerProductos, usaMaster } from '../lib/productos';
import { obtenerCatalogoWeb } from '../lib/catalogo-web';
import { rutaProducto } from '../lib/rutas-producto';

/**
 * Índice ligero para el buscador del encabezado. Se descarga una sola vez,
 * al enfocar el buscador, en lugar de incrustar el catálogo completo en cada página.
 * n = nombre, s = SKU, c = categoría, r = ruta (sin base).
 */
export const GET: APIRoute = async () => {
  const productos = await obtenerProductos();
  const vistos = new Set<string>();
  const indice = productos.flatMap((p) => {
    if (!p.Nombre) return [];
    const r = rutaProducto(p);
    if (vistos.has(r)) return [];
    vistos.add(r);
    return [{ n: p.Nombre, s: p.SKU != null ? String(p.SKU) : '', c: String(p.Categoria ?? '').trim(), r }];
  });

  /* Master nuevo: también una entrada por medida, que abre la página ya en esa clave. */
  if (usaMaster) {
    const { fichas } = await obtenerCatalogoWeb();
    for (const p of productos) {
      const ficha = p.Slug ? fichas.get(p.Slug) : undefined;
      if (!ficha || ficha.variantes.length < 2) continue;
      const base = rutaProducto(p);
      for (const v of ficha.variantes) {
        indice.push({ n: `${ficha.nombre} ${Object.values(v.valores).join(' ')}`.trim(), s: v.clave, c: ficha.categoria, r: `${base}/?clave=${encodeURIComponent(v.clave)}` });
      }
    }
  }

  return new Response(JSON.stringify(indice), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

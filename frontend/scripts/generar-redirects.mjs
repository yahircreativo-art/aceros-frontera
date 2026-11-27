/**
 * Redirecciones de las páginas de producto viejas (tabla MASTER_PRODUCTOS, una página por SKU)
 * a las nuevas del master (una página por grupo de medidas, con ?clave= para abrir la medida).
 *
 * Correr UNA vez antes de cambiar a CATALOGO_FUENTE=master (y cuando se agreguen productos listos):
 *   node scripts/generar-redirects.mjs            → lee Supabase (tabla vieja + vista web_variantes)
 *   node scripts/generar-redirects.mjs fixture.json → toma las variantes de un archivo local
 * Escribe public/_redirects (formato de Cloudflare). El SKU viejo es la misma clave del master.
 *   - SKU que ya está en la web nueva → 301 a su página (y medida).
 *   - SKU que aún no está listo para web → 302 al catálogo (temporal: puede tener página después).
 */
import { readFile, writeFile } from 'node:fs/promises';

try { process.loadEnvFile('.env'); } catch { /* variables ya en el entorno */ }
const URL_SB = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
const CLAVE = process.env.SUPABASE_ANON_KEY?.trim();
const TABLA_VIEJA = process.env.SUPABASE_PRODUCTS_TABLE?.trim() || 'MASTER_PRODUCTOS';
if (!URL_SB || !CLAVE) throw new Error('Faltan SUPABASE_URL / SUPABASE_ANON_KEY en .env');

async function leerTodo(vista, select, orden) {
  const filas = [];
  for (let i = 0; i < 100; i++) {
    const u = new URL(`${URL_SB}/rest/v1/${vista}`);
    u.searchParams.set('select', select);
    u.searchParams.set('order', orden);
    u.searchParams.set('limit', '1000');
    u.searchParams.set('offset', String(i * 1000));
    const r = await fetch(u, { headers: { apikey: CLAVE, Authorization: `Bearer ${CLAVE}` } });
    if (!r.ok) throw new Error(`${vista}: ${r.status} ${await r.text()}`);
    const b = await r.json();
    filas.push(...b);
    if (b.length < 1000) break;
  }
  return filas;
}

/* Igual que slugCategoria / slugProducto (modo legacy) de src/lib. */
const slug = (t) =>
  String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'categoria';
const slugViejo = (p) => {
  const nombre = slug(p.Nombre ?? 'producto').slice(0, 60).replace(/-+$/, '');
  const clave = p.SKU ?? p.ID;
  return clave != null && String(clave).trim() ? `${nombre}-${slug(String(clave))}` : nombre;
};

const viejos = await leerTodo(TABLA_VIEJA, 'ID,SKU,Nombre', 'ID.asc');
const variantes = process.argv[2]
  ? JSON.parse(await readFile(process.argv[2], 'utf-8')).variantes
  : await leerTodo('web_variantes', 'clave,grupo_id', 'clave.asc');

const porClave = new Map(variantes.map((v) => [String(v.clave).trim(), v.grupo_id]));
const tamGrupo = new Map();
for (const v of variantes) tamGrupo.set(v.grupo_id, (tamGrupo.get(v.grupo_id) ?? 0) + 1);

const lineas = [];
const vistos = new Set();
let nuevos = 0, pendientes = 0;
for (const p of viejos) {
  if (!p.Nombre) continue;
  const desde = `/producto/${slugViejo(p)}/`;
  if (vistos.has(desde)) continue;
  vistos.add(desde);
  const grupo = porClave.get(String(p.SKU ?? '').trim());
  if (grupo) {
    const hacia = `/producto/${grupo}/${tamGrupo.get(grupo) > 1 ? `?clave=${encodeURIComponent(String(p.SKU).trim())}` : ''}`;
    if (hacia === desde) continue;
    lineas.push(`${desde} ${hacia} 301`);
    nuevos++;
  } else {
    lineas.push(`${desde} /catalogo/ 302`);
    pendientes++;
  }
}

/* Cloudflare acepta hasta 2,000 redirecciones estáticas. */
if (lineas.length > 2000) console.warn(`[redirects] ${lineas.length} reglas: Cloudflare solo aplica las primeras 2,000.`);
await writeFile(
  new URL('../public/_redirects', import.meta.url),
  `# Generado por scripts/generar-redirects.mjs (${new Date().toISOString().slice(0, 10)}). No editar a mano.\n${lineas.join('\n')}\n`,
);
console.log(`[redirects] ${nuevos} a páginas nuevas, ${pendientes} al catálogo (aún no listos para web).`);

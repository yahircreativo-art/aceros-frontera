/**
 * Optimiza las fotos del catálogo nuevo (bucket `productos-web`) a WebP de menos de 50 KB
 * y las sube a un bucket aparte (`productos-web-opt`). Los originales no se tocan.
 *
 * Al terminar escribe `manifest.json` en el bucket optimizado: original → versión WebP.
 * El build (lib/catalogo-web.ts) lee ese manifiesto y usa la versión ligera; si una foto
 * todavía no está optimizada, se sigue mostrando la original.
 *
 * Es incremental: solo procesa fotos nuevas o que cambiaron (compara el ETag del original).
 *
 *   node scripts/optimizar-imagenes-supabase.mjs          → optimiza y sube lo pendiente
 *   node scripts/optimizar-imagenes-supabase.mjs --seco   → solo convierte y guarda en .cache/imagenes-opt/ para revisar
 *   node scripts/optimizar-imagenes-supabase.mjs --todo   → vuelve a procesar todas
 *
 * Necesita en .env: SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (la clave secreta, solo en esta PC; nunca en Cloudflare
 * ni en el repo). Opcionales: SUPABASE_IMAGENES_ORIGEN (productos-web), SUPABASE_IMAGENES_OPT (productos-web-opt).
 */
import { readFileSync, existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/* ------------------------------------------------------------------ configuración */

function leerEnv() {
  if (!existsSync('.env')) return {};
  return Object.fromEntries(
    readFileSync('.env', 'utf8')
      .split(/\r?\n/)
      .filter((l) => /^\s*[A-Z_][A-Z\d_]*\s*=/.test(l))
      .map((l) => {
        const i = l.indexOf('=');
        return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
      }),
  );
}

const env = { ...leerEnv(), ...process.env };
const URL_SUPABASE = env.SUPABASE_URL?.trim().replace(/\/+$/, '');
const CLAVE_SERVICIO = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const CLAVE_LECTURA = CLAVE_SERVICIO || env.SUPABASE_ANON_KEY?.trim();
const ORIGEN = env.SUPABASE_IMAGENES_ORIGEN?.trim() || 'productos-web';
const DESTINO = env.SUPABASE_IMAGENES_OPT?.trim() || 'productos-web-opt';

const SECO = process.argv.includes('--seco');
const TODO = process.argv.includes('--todo');
const CARPETA_SECO = path.resolve('.cache/imagenes-opt');

const PESO_MAXIMO = 50 * 1024;
/* Se prueba primero el lado más grande; si ni con calidad mínima cabe en 50 KB, se reduce. */
const LADOS = [1200, 1000, 850, 700, 560];
const CALIDAD_MAX = 82;
const CALIDAD_MIN = 45;
const EN_PARALELO = 4;

if (!URL_SUPABASE || !CLAVE_LECTURA) {
  console.error('Falta SUPABASE_URL o la clave en .env.');
  process.exit(1);
}
if (!SECO && !CLAVE_SERVICIO) {
  console.error(
    'Falta SUPABASE_SERVICE_ROLE_KEY en .env (Supabase → Project Settings → API Keys → service_role / secret).\n' +
      'Para solo probar la conversión sin subir nada: node scripts/optimizar-imagenes-supabase.mjs --seco',
  );
  process.exit(1);
}

const cabeceras = { apikey: CLAVE_LECTURA, Authorization: `Bearer ${CLAVE_LECTURA}` };
const prefijoOrigen = `${URL_SUPABASE}/storage/v1/object/public/${ORIGEN}/`;
const urlPublicaDestino = (ruta) => `${URL_SUPABASE}/storage/v1/object/public/${DESTINO}/${ruta}`;

/* ------------------------------------------------------------------ lectura */

async function leerVista(vista, select) {
  const filas = [];
  for (let i = 0; i < 100; i++) {
    const u = new URL(`${URL_SUPABASE}/rest/v1/${vista}`);
    u.searchParams.set('select', select);
    u.searchParams.set('limit', '1000');
    u.searchParams.set('offset', String(i * 1000));
    const r = await fetch(u, { headers: cabeceras, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`${vista}: Supabase respondió ${r.status}: ${await r.text()}`);
    const bloque = await r.json();
    filas.push(...bloque);
    if (bloque.length < 1000) break;
  }
  return filas;
}

/** Rutas (dentro del bucket de origen) de todas las fotos que usa el catálogo web. */
async function rutasDelCatalogo() {
  const [variantes, grupos] = await Promise.all([
    leerVista('web_variantes', 'imagenes'),
    leerVista('web_grupos', 'imagen'),
  ]);
  const urls = [
    ...variantes.flatMap((v) => (v.imagenes ?? []).map((i) => i?.url)),
    ...grupos.map((g) => g.imagen?.url),
  ].filter((u) => typeof u === 'string' && u.startsWith(prefijoOrigen));
  return [...new Set(urls.map((u) => decodeURIComponent(u.slice(prefijoOrigen.length))))];
}

async function leerManifiesto() {
  if (TODO) return {};
  try {
    const r = await fetch(`${urlPublicaDestino('manifest.json')}?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return {};
    const datos = await r.json();
    return datos?.imagenes ?? {};
  } catch {
    return {};
  }
}

const codificar = (ruta) => ruta.split('/').map(encodeURIComponent).join('/');

/* ------------------------------------------------------------------ conversión */

/** Busca la mejor calidad que deje la foto en menos de 50 KB (búsqueda binaria), reduciendo el lado si hace falta. */
async function aWebp(entrada) {
  const meta = await sharp(entrada).metadata();
  const ladoOriginal = Math.max(meta.width ?? 0, meta.height ?? 0) || LADOS[0];
  /* Nunca se agranda: se empieza por el tamaño real si la foto es más chica que 1200 px. */
  const lados = [Math.min(LADOS[0], ladoOriginal), ...LADOS.filter((l) => l < ladoOriginal)];
  let ultimo = null;

  for (const lado of [...new Set(lados)]) {
    const base = sharp(entrada)
      .rotate()
      .resize({ width: lado, height: lado, fit: 'inside', withoutEnlargement: true });

    const codificarCon = async (quality) => {
      const { data, info } = await base
        .clone()
        .webp({ quality, alphaQuality: 80, effort: 6, smartSubsample: true })
        .toBuffer({ resolveWithObject: true });
      return { data, ancho: info.width, alto: info.height, calidad: quality };
    };

    const maxima = await codificarCon(CALIDAD_MAX);
    if (maxima.data.length <= PESO_MAXIMO) return maxima;

    const minima = await codificarCon(CALIDAD_MIN);
    ultimo = minima;
    if (minima.data.length > PESO_MAXIMO) continue;

    let bajo = CALIDAD_MIN;
    let alto = CALIDAD_MAX;
    let mejor = minima;
    while (alto - bajo > 3) {
      const medio = Math.round((bajo + alto) / 2);
      const prueba = await codificarCon(medio);
      if (prueba.data.length <= PESO_MAXIMO) {
        mejor = prueba;
        bajo = medio;
      } else {
        alto = medio;
      }
    }
    return mejor;
  }
  /* Fotos con mucho detalle: último intento a 480 px y calidad baja; si aún no cabe, se usa y se avisa. */
  for (const quality of [38, 30]) {
    const { data, info } = await sharp(entrada)
      .rotate()
      .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
      .webp({ quality, alphaQuality: 70, effort: 6, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    ultimo = { data, ancho: info.width, alto: info.height, calidad: quality };
    if (data.length <= PESO_MAXIMO) break;
  }
  return ultimo;
}

/* ------------------------------------------------------------------ subida */

async function asegurarBucket() {
  const r = await fetch(`${URL_SUPABASE}/storage/v1/bucket/${DESTINO}`, { headers: cabeceras });
  if (r.ok) return;
  const crear = await fetch(`${URL_SUPABASE}/storage/v1/bucket`, {
    method: 'POST',
    headers: { ...cabeceras, 'content-type': 'application/json' },
    body: JSON.stringify({ id: DESTINO, name: DESTINO, public: true, allowed_mime_types: ['image/webp', 'application/json'] }),
  });
  if (!crear.ok) throw new Error(`No se pudo crear el bucket ${DESTINO}: ${crear.status} ${await crear.text()}`);
  console.log(`Bucket público "${DESTINO}" creado.`);
}

async function subir(ruta, datos, tipo, cache) {
  const r = await fetch(`${URL_SUPABASE}/storage/v1/object/${DESTINO}/${codificar(ruta)}`, {
    method: 'POST',
    headers: { ...cabeceras, 'content-type': tipo, 'cache-control': cache, 'x-upsert': 'true' },
    body: datos,
  });
  if (!r.ok) throw new Error(`subida ${ruta}: ${r.status} ${await r.text()}`);
}

/* ------------------------------------------------------------------ proceso */

const rutas = await rutasDelCatalogo();
const manifiesto = await leerManifiesto();
console.log(`\n${rutas.length} fotos en el catálogo web. Origen: ${ORIGEN} → destino: ${SECO ? CARPETA_SECO : DESTINO}\n`);

if (SECO) await mkdir(CARPETA_SECO, { recursive: true });
else await asegurarBucket();

let hechas = 0;
let saltadas = 0;
let errores = 0;
let antes = 0;
let despues = 0;
const pendientes = [...rutas];

async function guardarManifiesto() {
  if (SECO) return;
  const cuerpo = JSON.stringify({ actualizado: new Date().toISOString(), origen: ORIGEN, imagenes: manifiesto });
  /* Caché corta: el build siempre debe ver la versión nueva. */
  await subir('manifest.json', cuerpo, 'application/json', 'max-age=60');
}

async function trabajador() {
  while (pendientes.length) {
    const ruta = pendientes.shift();
    try {
      const respuesta = await fetch(prefijoOrigen + codificar(ruta), { signal: AbortSignal.timeout(60000) });
      if (!respuesta.ok) throw new Error(`descarga ${respuesta.status}`);
      const etag = respuesta.headers.get('etag') ?? '';
      const previo = manifiesto[ruta];
      if (previo && previo.etag === etag && !SECO) {
        saltadas++;
        await respuesta.body?.cancel();
        continue;
      }

      const original = Buffer.from(await respuesta.arrayBuffer());
      const resultado = await aWebp(original);
      const rutaWebp = ruta.replace(/\.[a-z\d]+$/i, '') + '.webp';

      if (SECO) {
        const archivo = path.join(CARPETA_SECO, rutaWebp);
        await mkdir(path.dirname(archivo), { recursive: true });
        await writeFile(archivo, resultado.data);
      } else {
        await subir(rutaWebp, resultado.data, 'image/webp', 'public, max-age=31536000, immutable');
        manifiesto[ruta] = {
          ruta: rutaWebp,
          ancho: resultado.ancho,
          alto: resultado.alto,
          bytes: resultado.data.length,
          etag,
        };
      }

      antes += original.length;
      despues += resultado.data.length;
      hechas++;
      const kb = (resultado.data.length / 1024).toFixed(1);
      const aviso = resultado.data.length > PESO_MAXIMO ? '  ⚠ no bajó de 50 KB' : '';
      console.log(
        `✔ ${ruta}  ${Math.round(original.length / 1024)} KB → ${kb} KB  (${resultado.ancho}×${resultado.alto}, q${resultado.calidad})${aviso}`,
      );
      if (!SECO && hechas % 50 === 0) await guardarManifiesto();
    } catch (error) {
      errores++;
      console.error(`✖ ${ruta}: ${error instanceof Error ? error.message : error}`);
    }
  }
}

await Promise.all(Array.from({ length: EN_PARALELO }, trabajador));
await guardarManifiesto();

const mb = (b) => (b / 1024 / 1024).toFixed(1);
console.log(`\n${hechas} optimizadas, ${saltadas} ya estaban al día, ${errores} con error.`);
if (hechas) console.log(`Peso: ${mb(antes)} MB → ${mb(despues)} MB`);

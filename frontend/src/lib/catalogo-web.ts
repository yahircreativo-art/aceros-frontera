/**
 * Catálogo del master nuevo (MASTER_PRODUCTOS_WEB → Supabase).
 *
 * Lee las vistas públicas web_grupos, web_variantes, web_columnas y web_config (las crea supabase_web.sql),
 * que ya traen SOLO los productos con listo_para_web. Cada grupo es una página de producto y sus variantes
 * son las medidas que el cliente elige con los selectores.
 *
 * Para trabajar sin Supabase: CATALOGO_WEB_JSON=ruta/a/catalogo.json con { grupos, variantes, columnas, config }.
 */
import type { Producto } from './types';
import {
  compararLlaves,
  formatoValor,
  llaveOrden,
  renderPlantilla,
  type EjeFicha,
  type FichaGrupo,
  type ImagenWeb,
  type VarianteFicha,
} from './variantes';

type Atributos = Record<string, string | number | boolean | null>;

interface FilaGrupo {
  grupo_id: string;
  nombre: string | null;
  descripcion: string | null;
  categoria: string | null;
  familia: string | null;
  subfamilia: string | null;
  marca: string | null;
  tabla_atributos: string | null;
  orden: number | null;
  num_variantes: number | null;
  imagen: ImagenWeb | null;
}

interface FilaVariante {
  clave: string;
  grupo_id: string;
  descripcion_web: string | null;
  marca: string | null;
  modelo_num_parte: string | null;
  unidad_venta: string | null;
  sobre_pedido: boolean | null;
  medida_principal_label: string | null;
  peso_kg_unidad: number | null;
  tabla_atributos: string | null;
  atributos: Atributos | null;
  imagenes: ImagenWeb[] | null;
}

interface FilaColumna {
  tabla: string;
  columna: string;
  etiqueta_web: string | null;
  unidad: string | null;
  tipo_dato: string | null;
}

interface FilaConfig {
  tabla: string;
  rol: 'nombre' | 'grupo' | 'selector' | 'tabla';
  posicion: number;
  columna: string | null;
  etiqueta: string | null;
  plantilla: string | null;
  ordenar_por: string | null;
}

export interface CatalogoWeb {
  /** Una entrada por página, con la forma que ya usa todo el sitio (header, catálogo, buscador). */
  productos: Producto[];
  fichas: Map<string, FichaGrupo>;
  /** clave (SKU) → grupo_id, para el buscador y las redirecciones. */
  grupoDeClave: Map<string, string>;
}

/* Nombre de la categoría en la web a partir de la familia del master. */
const CATEGORIA_WEB: Record<string, string> = {
  Refacciones: 'Refacciones para herramienta',
  'Otros acero': 'Otros productos de acero',
};

/* Columnas que no aportan en la ficha técnica (ya se muestran en otro lado). */
const OCULTAS_FICHA = new Set(['clave']);
const SIN_DATO = 'Sin especificar';

/* ------------------------------------------------------------------ lectura */

const BLOQUE = 1000;

async function leerVista<T>(url: string, clave: string, vista: string, select: string, orden: string): Promise<T[]> {
  const filas: T[] = [];
  for (let i = 0; i < 100; i++) {
    const u = new URL(`${url}/rest/v1/${vista}`);
    u.searchParams.set('select', select);
    u.searchParams.set('order', orden);
    u.searchParams.set('limit', String(BLOQUE));
    u.searchParams.set('offset', String(i * BLOQUE));
    const r = await fetch(u, {
      headers: { apikey: clave, Authorization: `Bearer ${clave}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`${vista}: Supabase respondió ${r.status}: ${await r.text()}`);
    const bloque = (await r.json()) as T[];
    filas.push(...bloque);
    if (bloque.length < BLOQUE) break;
  }
  return filas;
}

interface Crudo {
  grupos: FilaGrupo[];
  variantes: FilaVariante[];
  columnas: FilaColumna[];
  config: FilaConfig[];
}

async function leerCrudo(url: string | undefined, clave: string | undefined, archivo: string | undefined): Promise<Crudo> {
  if (archivo) {
    const { readFile } = await import('node:fs/promises');
    return JSON.parse(await readFile(archivo, 'utf-8')) as Crudo;
  }
  if (!url || !clave) return { grupos: [], variantes: [], columnas: [], config: [] };
  const [grupos, variantes, columnas, config, ligeras] = await Promise.all([
    leerVista<FilaGrupo>(url, clave, 'web_grupos', '*', 'grupo_id.asc'),
    leerVista<FilaVariante>(url, clave, 'web_variantes', '*', 'clave.asc'),
    leerVista<FilaColumna>(url, clave, 'web_columnas', '*', 'tabla.asc,columna.asc'),
    leerVista<FilaConfig>(url, clave, 'web_config', '*', 'tabla.asc,rol.asc,posicion.asc'),
    leerImagenesLigeras(url),
  ]);
  for (const g of grupos) if (g.imagen) g.imagen = ligeras(g.imagen);
  for (const v of variantes) v.imagenes = v.imagenes?.map((i) => (i ? ligeras(i) : i)) ?? null;
  return { grupos, variantes, columnas, config };
}

/* ------------------------------------------------------------------ fotos ligeras */

const BUCKET_ORIGEN = (import.meta.env.SUPABASE_IMAGENES_ORIGEN as string | undefined)?.trim() || 'productos-web';
const BUCKET_LIGERO = (import.meta.env.SUPABASE_IMAGENES_OPT as string | undefined)?.trim() || 'productos-web-opt';

interface EntradaLigera { ruta: string; ancho?: number; alto?: number }

/**
 * scripts/optimizar-imagenes-supabase.mjs deja en BUCKET_LIGERO una copia WebP de menos de 50 KB de cada foto
 * y un manifest.json (ruta original → copia). Devuelve una función que cambia cada foto por su copia ligera;
 * las que aún no se optimizan se quedan con la original. Sin manifiesto no cambia nada.
 */
async function leerImagenesLigeras(url: string): Promise<(img: ImagenWeb) => ImagenWeb> {
  const publico = `${url}/storage/v1/object/public/`;
  const prefijo = `${publico}${BUCKET_ORIGEN}/`;
  let mapa: Record<string, EntradaLigera> = {};
  try {
    const r = await fetch(`${publico}${BUCKET_LIGERO}/manifest.json`, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (r.ok) mapa = ((await r.json()) as { imagenes?: Record<string, EntradaLigera> }).imagenes ?? {};
  } catch (error) {
    console.warn(`[catalogo-web] Sin manifiesto de fotos ligeras, se usan las originales: ${error instanceof Error ? error.message : error}`);
  }
  const total = Object.keys(mapa).length;
  if (total) console.info(`[catalogo-web] ${total} fotos ligeras disponibles (${BUCKET_LIGERO}).`);

  const codificar = (ruta: string) => ruta.split('/').map(encodeURIComponent).join('/');
  return (img) => {
    if (!img.url?.startsWith(prefijo)) return img;
    let ruta: string;
    try {
      ruta = decodeURIComponent(img.url.slice(prefijo.length));
    } catch {
      return img;
    }
    const ligera = mapa[ruta];
    if (!ligera) return img;
    return {
      url: `${publico}${BUCKET_LIGERO}/${codificar(ligera.ruta)}`,
      ancho: ligera.ancho ?? img.ancho,
      alto: ligera.alto ?? img.alto,
    };
  };
}

/* ------------------------------------------------------------------ armado */

interface ColumnaInfo { etiqueta: string; unidad: string; tipo: string }

function encabezado(c: ColumnaInfo): string {
  return c.unidad ? `${c.etiqueta} (${c.unidad})` : c.etiqueta;
}

/** Especificaciones legibles de un SKU. Si hay "Lado A" en texto (1/4") no repite "Lado A (pulg)" en número. */
function fichaTecnica(atributos: Atributos, orden: string[], info: Map<string, ColumnaInfo>): [string, string][] {
  const conTexto = new Set(
    orden.filter((c) => c.endsWith('_label') && formatoValor(atributos[c])).map((c) => info.get(c)?.etiqueta ?? c),
  );
  const out: [string, string][] = [];
  const vistos = new Set<string>();
  for (const col of orden) {
    if (OCULTAS_FICHA.has(col)) continue;
    const valor = formatoValor(atributos[col]);
    if (!valor) continue;
    const c = info.get(col) ?? { etiqueta: col, unidad: '', tipo: 'text' };
    if (!col.endsWith('_label') && conTexto.has(c.etiqueta) && c.unidad === 'pulg') continue;
    const etiqueta = col.endsWith('_label') ? c.etiqueta : encabezado(c);
    if (vistos.has(etiqueta)) continue;
    vistos.add(etiqueta);
    out.push([etiqueta, valor]);
  }
  return out;
}

function armar(crudo: Crudo): CatalogoWeb {
  const info = new Map<string, Map<string, ColumnaInfo>>();
  const ordenColumnas = new Map<string, string[]>();
  for (const c of crudo.columnas) {
    if (!info.has(c.tabla)) { info.set(c.tabla, new Map()); ordenColumnas.set(c.tabla, []); }
    info.get(c.tabla)!.set(c.columna, { etiqueta: c.etiqueta_web || c.columna, unidad: c.unidad || '', tipo: c.tipo_dato || 'text' });
    ordenColumnas.get(c.tabla)!.push(c.columna);
  }

  const cfg = new Map<string, { selectores: FilaConfig[]; tabla: string[] }>();
  for (const f of [...crudo.config].sort((a, b) => a.posicion - b.posicion)) {
    const t = cfg.get(f.tabla) ?? { selectores: [], tabla: [] };
    if (f.rol === 'selector') t.selectores.push(f);
    if (f.rol === 'tabla' && f.columna) t.tabla.push(f.columna);
    cfg.set(f.tabla, t);
  }

  const porGrupo = new Map<string, FilaVariante[]>();
  for (const v of crudo.variantes) {
    if (!porGrupo.has(v.grupo_id)) porGrupo.set(v.grupo_id, []);
    porGrupo.get(v.grupo_id)!.push(v);
  }

  const fichas = new Map<string, FichaGrupo>();
  const productos: Producto[] = [];
  const grupoDeClave = new Map<string, string>();

  for (const g of crudo.grupos) {
    const filas = porGrupo.get(g.grupo_id) ?? [];
    if (!filas.length) continue;
    const tabla = g.tabla_atributos ?? filas[0].tabla_atributos ?? '';
    const infoTabla = info.get(tabla) ?? new Map<string, ColumnaInfo>();
    const ordenTabla = ordenColumnas.get(tabla) ?? Object.keys(filas[0].atributos ?? {});
    const conf = cfg.get(tabla) ?? { selectores: [], tabla: [] };
    const varias = filas.length > 1;

    /* Valores de cada selector por SKU y su llave de orden. */
    const selectores = varias ? conf.selectores : [];
    const datos = filas.map((f) => {
      const a = f.atributos ?? {};
      const valores: Record<string, string> = {};
      const llaves: Record<string, number[]> = {};
      for (const s of selectores) {
        const t = renderPlantilla(s.plantilla ?? '', a);
        valores[s.columna!] = t;
        llaves[s.columna!] = llaveOrden(t, a, (s.ordenar_por ?? '').split(',').map((x) => x.trim()).filter(Boolean));
      }
      return { f, a, valores, llaves };
    });

    /* Solo son selector los ejes con más de un valor; los de un solo valor se muestran fijos. */
    const ejes: EjeFicha[] = [];
    const fijos: [string, string][] = [];
    for (const s of selectores) {
      const id = s.columna!;
      /* Un SKU sin ese dato en un eje que sí varía: "Sin especificar" (para que se pueda elegir). */
      const conDato = datos.filter((d) => d.valores[id]);
      if (conDato.length && conDato.length < datos.length) {
        for (const d of datos) if (!d.valores[id]) { d.valores[id] = SIN_DATO; d.llaves[id] = [Infinity]; }
      }
      const distintos = [...new Set(datos.map((d) => d.valores[id]).filter(Boolean))];
      if (distintos.length > 1) {
        const llave = (v: string) => datos.find((d) => d.valores[id] === v)!.llaves[id];
        distintos.sort((x, y) => compararLlaves(llave(x), llave(y)) || x.localeCompare(y, 'es', { numeric: true }));
        ejes.push({ id, etiqueta: s.etiqueta || id, valores: distintos });
      } else if (distintos.length === 1 && datos.every((d) => d.valores[id] === distintos[0])) {
        fijos.push([s.etiqueta || id, distintos[0]]);
      }
    }
    /* Medidas iguales en todos los ejes no se podrían elegir: se agrega la clave como último selector. */
    const firmas = new Set(datos.map((d) => ejes.map((e) => d.valores[e.id]).join('|')));
    if (varias && firmas.size < datos.length) {
      for (const d of datos) d.valores.clave = d.f.clave;
      ejes.push({ id: 'clave', etiqueta: 'Clave', valores: datos.map((d) => d.f.clave) });
    }

    datos.sort((x, y) => {
      for (const e of ejes) {
        const d = e.valores.indexOf(x.valores[e.id]) - e.valores.indexOf(y.valores[e.id]);
        if (d) return d;
      }
      return x.f.clave.localeCompare(y.f.clave, 'es', { numeric: true });
    });

    /* Tabla de medidas: columnas configuradas que tengan algún dato. */
    const colsTabla = varias ? conf.tabla.filter((c) => datos.some((d) => formatoValor(d.a[c]))) : [];
    const columnas = ['Clave', ...colsTabla.map((c) => {
      const i = infoTabla.get(c) ?? { etiqueta: c, unidad: '', tipo: 'text' };
      return c.endsWith('_label') ? i.etiqueta : encabezado(i);
    })];

    const variantes: VarianteFicha[] = datos.map(({ f, a, valores }) => {
      const pesoPza = Number(a.peso_kg_pza ?? f.peso_kg_unidad);
      return {
        clave: f.clave,
        descripcion: f.descripcion_web ?? '',
        valores,
        celdas: [f.clave, ...colsTabla.map((c) => formatoValor(a[c]) || '—')],
        ficha: fichaTecnica(a, ordenTabla, infoTabla),
        unidadVenta: f.unidad_venta ?? '',
        sobrePedido: Boolean(f.sobre_pedido),
        pesoKg: Number.isFinite(pesoPza) && pesoPza > 0 ? pesoPza : null,
        imagenes: (f.imagenes ?? []).filter((i) => i?.url),
      };
    });

    const familia = g.familia ?? '';
    const ficha: FichaGrupo = {
      id: g.grupo_id,
      nombre: (g.nombre ?? '').trim() || filas[0].descripcion_web || g.grupo_id,
      descripcion: (g.descripcion ?? '').trim(),
      categoria: CATEGORIA_WEB[familia] ?? familia ?? g.categoria ?? '',
      familia,
      subfamilia: g.subfamilia ?? '',
      marca: g.marca ?? '',
      ejes,
      fijos,
      columnas,
      variantes,
    };
    fichas.set(g.grupo_id, ficha);
    for (const v of variantes) grupoDeClave.set(v.clave, g.grupo_id);

    const imagen = variantes.find((v) => v.imagenes.length)?.imagenes[0]?.url ?? g.imagen?.url ?? null;
    const resumen = varias
      ? `${variantes.length} medidas${ejes.length ? `: ${ejes[0].valores[0]} a ${ejes[0].valores.at(-1)}` : ''}`
      : filas[0].medida_principal_label ?? '';
    productos.push({
      ID: g.grupo_id,
      SKU: varias ? null : variantes[0].clave,
      Nombre: ficha.nombre,
      Categoria: ficha.categoria,
      Imagen: imagen,
      DescripcionCorta: resumen,
      Descripcion: ficha.descripcion || (varias ? '' : variantes[0].descripcion),
      Slug: g.grupo_id,
      NumVariantes: variantes.length,
      Marca: ficha.marca || null,
      Filtros: Object.fromEntries(
        [
          ['Tipo de producto', ficha.subfamilia],
          ['Marca', ficha.marca],
          ...ficha.fijos.filter(([e]) => !/clave/i.test(e)),
        ].filter(([, v]) => v),
      ),
    });
  }

  productos.sort((a, b) => String(a.Categoria).localeCompare(String(b.Categoria), 'es') || String(a.Nombre).localeCompare(String(b.Nombre), 'es', { numeric: true }));
  return { productos, fichas, grupoDeClave };
}

/* ------------------------------------------------------------------ API */

const URL_SUPABASE = (import.meta.env.SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '');
const CLAVE_PUBLICA = (import.meta.env.SUPABASE_ANON_KEY as string | undefined)?.trim();
const ARCHIVO_LOCAL = (import.meta.env.CATALOGO_WEB_JSON as string | undefined)?.trim();

let pendiente: Promise<CatalogoWeb> | null = null;

/** Se descarga una sola vez por build. Si falla, catálogo vacío (el sitio se publica igual). */
export function obtenerCatalogoWeb(): Promise<CatalogoWeb> {
  pendiente ??= leerCrudo(URL_SUPABASE, CLAVE_PUBLICA, ARCHIVO_LOCAL)
    .then((crudo) => {
      const cat = armar(crudo);
      const medidas = [...cat.fichas.values()].reduce((t, f) => t + f.variantes.length, 0);
      console.info(`[catalogo-web] ${cat.productos.length} páginas de producto, ${medidas} medidas publicadas.`);
      return cat;
    })
    .catch((error) => {
      console.warn(`[catalogo-web] No se pudo leer el catálogo, queda vacío: ${error instanceof Error ? error.message : error}`);
      return { productos: [], fichas: new Map(), grupoDeClave: new Map() };
    });
  return pendiente;
}

export async function obtenerFicha(grupoId: string): Promise<FichaGrupo | undefined> {
  return (await obtenerCatalogoWeb()).fichas.get(grupoId);
}

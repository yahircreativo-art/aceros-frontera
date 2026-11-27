/**
 * Medidas (variantes) de una página de producto del master nuevo.
 * Funciones puras: las usa el build (lib/catalogo-web.ts) y el navegador (FichaProducto.tsx).
 *
 * Un grupo es una página ("PTR Cuadrado Negro"); cada variante es un SKU con su medida.
 * Los ejes son los selectores ("Medida", "Espesor", "Largo") y salen de config_web.
 */

export interface ImagenWeb {
  url: string;
  ancho?: number | null;
  alto?: number | null;
}

export interface EjeFicha {
  id: string;
  etiqueta: string;
  /** Valores en orden (de menor a mayor medida). */
  valores: string[];
}

export interface VarianteFicha {
  clave: string;
  descripcion: string;
  /** Valor de cada eje: { medida: '4" x 4"', espesor: '1/4"' }. */
  valores: Record<string, string>;
  /** Celdas de la tabla de medidas, en el orden de FichaGrupo.columnas. */
  celdas: string[];
  /** Especificaciones [etiqueta, valor] para la ficha técnica. */
  ficha: [string, string][];
  unidadVenta: string;
  sobrePedido: boolean;
  /** Peso por pieza en kg, si se conoce (para el peso aproximado de la lista). */
  pesoKg: number | null;
  imagenes: ImagenWeb[];
}

export interface FichaGrupo {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  familia: string;
  subfamilia: string;
  marca: string;
  /** Selectores con más de un valor. */
  ejes: EjeFicha[];
  /** Datos iguales en todas las medidas (se muestran fijos): [etiqueta, valor]. */
  fijos: [string, string][];
  /** Encabezados de la tabla de medidas. */
  columnas: string[];
  variantes: VarianteFicha[];
}

/* ---------- Plantillas ("{lado_a_label} x {lado_b_label}|{largo_m} m") ---------- */

type Valores = Record<string, unknown>;

export function formatoValor(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  if (typeof v === 'number') return Number.isFinite(v) ? v.toLocaleString('es-MX', { maximumFractionDigits: 3 }) : '';
  const t = String(v).trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return formatoValor(Number(t));
  if (/^true$/i.test(t)) return 'Sí';
  if (/^false$/i.test(t)) return 'No';
  return t;
}

/** Igual que web_config.render() en Python: la primera alternativa con todas sus columnas llenas, o ''. */
export function renderPlantilla(plantilla: string, valores: Valores): string {
  for (const alt of plantilla.split('|')) {
    const cols = [...alt.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (cols.length && cols.every((c) => formatoValor(valores[c]))) {
      return alt.replace(/\{(\w+)\}/g, (_, c: string) => formatoValor(valores[c])).trim();
    }
  }
  return '';
}

/* ---------- Orden por medida ---------- */

/** "1 1/2\"" → 1.5 · "5/16\"" → 0.3125 · "Cal. 14" → 14 · "12 mm" → 12. NaN si no hay número. */
export function numeroDeTexto(texto: string): number {
  const t = texto.replace(/,/g, '');
  const mixto = t.match(/(\d+)\s+(\d+)\/(\d+)/);
  if (mixto) return Number(mixto[1]) + Number(mixto[2]) / Number(mixto[3]);
  const frac = t.match(/(\d+)\/(\d+)/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = t.match(/\d*\.?\d+/);
  return num ? Number(num[0]) : NaN;
}

/** Llave de orden de un valor: columnas numéricas de ordenar_por o, si no hay, el número del texto. */
export function llaveOrden(texto: string, atributos: Valores, ordenarPor: string[]): number[] {
  /* null y '' no cuentan (Number() los vuelve 0). */
  const nums = ordenarPor
    .map((c) => atributos[c])
    .filter((v) => v !== null && v !== undefined && String(v).trim() !== '')
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length) return nums;
  const n = numeroDeTexto(texto);
  return Number.isFinite(n) ? [n] : [];
}

export function compararLlaves(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? -Infinity) - (b[i] ?? -Infinity);
    if (d) return d;
  }
  return 0;
}

/* ---------- Selección ---------- */

export type Seleccion = Record<string, string>;

export function seleccionDe(variante: VarianteFicha | undefined): Seleccion {
  return variante ? { ...variante.valores } : {};
}

/** ¿Hay alguna medida con este valor que respete lo demás que ya eligió el cliente? */
export function disponible(ficha: FichaGrupo, seleccion: Seleccion, ejeId: string, valor: string): boolean {
  return ficha.variantes.some(
    (v) => v.valores[ejeId] === valor && ficha.ejes.every((e) => e.id === ejeId || !seleccion[e.id] || v.valores[e.id] === seleccion[e.id]),
  );
}

/**
 * Variante al elegir `valor` en `ejeId`: la que tenga ese valor y coincida con más de lo ya elegido
 * (dando prioridad a los primeros ejes). Así nunca se llega a una combinación que no existe.
 */
export function resolver(ficha: FichaGrupo, seleccion: Seleccion, ejeId: string, valor: string): VarianteFicha | undefined {
  let mejor: VarianteFicha | undefined;
  let puntos = -1;
  for (const v of ficha.variantes) {
    if (v.valores[ejeId] !== valor) continue;
    const p = ficha.ejes.reduce(
      (t, e, i) => t + (e.id !== ejeId && seleccion[e.id] && v.valores[e.id] === seleccion[e.id] ? 2 ** (ficha.ejes.length - i) : 0),
      0,
    );
    if (p > puntos) { mejor = v; puntos = p; }
  }
  return mejor;
}

/** Texto corto de la medida elegida: '4" x 4", 1/4", 20\''. */
export function textoMedida(ficha: FichaGrupo, variante: VarianteFicha): string {
  return ficha.ejes.map((e) => variante.valores[e.id]).filter(Boolean).join(', ');
}

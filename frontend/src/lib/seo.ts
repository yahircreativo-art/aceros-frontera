import seo from '../data/seo.json';

export type PageId = keyof typeof seo.pages;
export type PageSeo = (typeof seo.pages)[PageId];

export const siteSeo = seo.site;

export function whatsappUrl(mensaje: string = seo.site.whatsappMessage): string {
  return `https://wa.me/${seo.site.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/*
 * Cotización automática para respond.io.
 * Los botones de cotizar del catálogo agregan al final del mensaje un bloque fijo:
 *
 *   Cotización web
 *   Tipo: Herramienta | Accesorio | Material | Mixto
 *   Categoría: <categoría> | Mixto
 *   Incluye: <categorías>          (solo con varias categorías)
 *
 * El workflow de respond.io busca "Cotización web" para saber que el cliente viene
 * de la página, y "Tipo: …" / "Categoría: …" para clasificar. No cambies estos textos
 * sin cambiar también las condiciones del workflow.
 */
export const MARCA_COTIZACION_WEB = 'Cotización web';

export type TipoCotizacion = 'Herramienta' | 'Accesorio' | 'Material' | 'Mixto';

/* Por palabras del nombre de la categoría (sin acentos). Lo que no coincide es Accesorio. */
const PALABRAS_HERRAMIENTA = ['bosch', 'truper', 'herramienta'];
/* Familias de acero (páginas /acero/<familia>/). "Ferretería" no entra: es categoría de Supabase. */
const PALABRAS_MATERIAL = [
  'lamina', 'construccion', 'perfil', 'plano', 'estructural', 'tuberia', 'acero',
  /* Familias del master nuevo (CATALOGO_FUENTE=master). */
  'ptr', 'placa', 'solera', 'angulo', 'canal', 'polin', 'solido', 'viga', 'varilla', 'alambre', 'cemento', 'castillo', 'reja', 'malla',
];

const sinAcentos = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function tipoDeCategoria(categoria: string): Exclude<TipoCotizacion, 'Mixto'> {
  const clave = sinAcentos(categoria);
  /* "Accesorios para PTR" es accesorio aunque nombre una familia de acero. */
  if (clave.startsWith('accesorio')) return 'Accesorio';
  if (PALABRAS_HERRAMIENTA.some((p) => clave.includes(p))) return 'Herramienta';
  if (PALABRAS_MATERIAL.some((p) => clave.includes(p))) return 'Material';
  return 'Accesorio';
}

/** Bloque que lee respond.io: marca de origen, tipo y categoría. Vacío si no hay categoría. */
export function bloqueCotizacion(categorias: (string | null | undefined)[]): string {
  const unicas = [...new Set(categorias.map((c) => String(c ?? '').trim()).filter(Boolean))];
  if (!unicas.length) return '';
  const tipos = [...new Set(unicas.map(tipoDeCategoria))];
  const tipo: TipoCotizacion = tipos.length === 1 ? tipos[0] : 'Mixto';
  return [
    MARCA_COTIZACION_WEB,
    `Tipo: ${tipo}`,
    unicas.length === 1 ? `Categoría: ${unicas[0]}` : `Categoría: Mixto\nIncluye: ${unicas.join(', ')}`,
  ].join('\n');
}

/** Mensaje de WhatsApp con el bloque de cotización web al final (si hay categoría). */
export function conCategoria(mensaje: string, ...categorias: (string | null | undefined)[]): string {
  const bloque = bloqueCotizacion(categorias);
  return bloque ? `${mensaje}\n\n${bloque}` : mensaje;
}

/** Corta en el último espacio antes de `max` para no partir palabras en títulos y descripciones. */
export function recortarTexto(texto: string, max: number): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  return `${corte.slice(0, corte.lastIndexOf(' ') > 0 ? corte.lastIndexOf(' ') : corte.length).replace(/[,;:.\s-]+$/, '')}…`;
}

/** "ABRAZADERA DE ARRANQUE 1 3/8" → "Abrazadera de arranque 1 3/8". */
export function nombreLegible(nombre: string): string {
  const minus = nombre.trim().toLocaleLowerCase('es-MX');
  return minus.charAt(0).toLocaleUpperCase('es-MX') + minus.slice(1);
}

/** Ciudades con sucursal, para textos SEO locales. */
export const ciudadesSeo = 'Tijuana, Mexicali y Ensenada';

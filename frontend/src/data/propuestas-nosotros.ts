/**
 * Secciones de la página Nosotros con variantes de diseño y la que está
 * publicada. La vista /propuestas/nosotros/ genera una página por variante
 * (mismo panel que la portada: components/PanelPropuestas.astro).
 * Para publicar otra variante: cambia `actual` aquí y pásala en
 * src/pages/nosotros.astro (`Portada` o `Tarjetas` de PaginaNosotros).
 */
export type SeccionNosotros = 'portada' | 'tarjetas';

export interface PropuestaNosotros {
  id: SeccionNosotros;
  titulo: string;
  letras: string[];
  /** Variante publicada ('' = la versión de siempre). */
  actual: string;
  sinVariante?: string;
}

export const propuestasNosotros: PropuestaNosotros[] = [
  /* '' = la portada de HistoriaLogo (el logo grande que viaja a la historia). */
  { id: 'portada', titulo: 'Portada', letras: ['A', 'B', 'C'], actual: '', sinVariante: 'la actual' },
  { id: 'tarjetas', titulo: 'Tarjetas', letras: ['A', 'B', 'C', 'D', 'E', 'F'], actual: 'F' },
];

export type SeleccionNosotros = Record<SeccionNosotros, string>;

export const seleccionNosotrosActual = (): SeleccionNosotros =>
  Object.fromEntries(propuestasNosotros.map((p) => [p.id, p.actual])) as SeleccionNosotros;

/** Ruta (sin base) de la vista de una variante: la publicada es /propuestas/nosotros/. */
export function rutaPropuestaNosotros(seccion: string, letra: string): string {
  const p = propuestasNosotros.find((x) => x.id === seccion);
  return !p || p.actual === letra ? '/propuestas/nosotros/' : `/propuestas/nosotros/${seccion}-${letra.toLowerCase()}/`;
}

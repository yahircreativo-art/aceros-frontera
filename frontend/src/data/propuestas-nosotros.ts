/**
 * Secciones de la página Nosotros con variantes de diseño y la que está
 * publicada. La vista /propuestas/nosotros/ genera una página por variante
 * (mismo panel que la portada: components/PanelPropuestas.astro).
 * Para publicar otra variante: cambia `actual` aquí y pásala en
 * src/pages/nosotros.astro (`Portada`, `Historia`, `Tarjetas`, `Eventos` o `Testimonios` de PaginaNosotros).
 */
export type SeccionNosotros = 'portada' | 'historia' | 'tarjetas' | 'eventos' | 'testimonios';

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
  { id: 'portada', titulo: 'Portada', letras: ['A', 'B', 'C'], actual: 'C', sinVariante: 'la anterior' },
  /* '' = nosotros/LineaTiempo.astro (recorrido horizontal como las tarjetas C). */
  { id: 'historia', titulo: 'Historia', letras: ['A', 'D', 'E'], actual: 'E', sinVariante: 'la anterior' },
  { id: 'tarjetas', titulo: 'Tarjetas', letras: ['C', 'D'], actual: 'D' },
  /* A = nosotros/Eventos.astro (cuadrícula que se despliega); B = collage de fotos; C = el collage simétrico; D = publicaciones tipo Instagram. */
  { id: 'eventos', titulo: 'Eventos', letras: ['A', 'B', 'C', 'D'], actual: 'B' },
  /* components/nosotros-testimonios/. '' = la página publicada no tiene esta sección. */
  /* A = cuadrícula de videos; D = slider; E = reproductor con lista. */
  { id: 'testimonios', titulo: 'Testimonios', letras: ['A', 'D', 'E'], actual: 'A', sinVariante: 'sin sección' },
];

export type SeleccionNosotros = Record<SeccionNosotros, string>;

export const seleccionNosotrosActual = (): SeleccionNosotros =>
  Object.fromEntries(propuestasNosotros.map((p) => [p.id, p.actual])) as SeleccionNosotros;

/** Ruta (sin base) de la vista de una variante: la publicada es /propuestas/nosotros/. */
export function rutaPropuestaNosotros(seccion: string, letra: string): string {
  const p = propuestasNosotros.find((x) => x.id === seccion);
  return !p || p.actual === letra ? '/propuestas/nosotros/' : `/propuestas/nosotros/${seccion}-${letra.toLowerCase()}/`;
}

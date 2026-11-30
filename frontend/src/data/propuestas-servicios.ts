/**
 * Secciones de la página Servicios con variantes de diseño y la que está
 * publicada. La vista /propuestas/servicios/ genera una página por variante
 * (mismo panel que la portada: components/PanelPropuestas.astro).
 * Para publicar otra variante: cambia `actual` aquí y pásala en
 * src/pages/servicios.astro (`Portada` o `Detalle` de PaginaServicios).
 */
export type SeccionServicios = 'portada' | 'detalle' | 'centro';

export interface PropuestaServicios {
  id: SeccionServicios;
  titulo: string;
  letras: string[];
  /** Variante publicada ('' = la versión de siempre, servicios-*\/…Actual.astro). */
  actual: string;
  sinVariante?: string;
}

export const propuestasServicios: PropuestaServicios[] = [
  { id: 'portada', titulo: 'Portada', letras: ['A', 'B', 'C'], actual: 'B' },
  { id: 'detalle', titulo: 'Detalle', letras: ['A', 'C', 'D', 'E'], actual: 'E' },
  /* '' = home/CentroServicio.astro (reparación y garantía, sin patrón). */
  { id: 'centro', titulo: 'Centro', letras: ['A', 'B', 'C'], actual: '', sinVariante: 'la actual' },
];

export type SeleccionServicios = Record<SeccionServicios, string>;

export const seleccionServiciosActual = (): SeleccionServicios =>
  Object.fromEntries(propuestasServicios.map((p) => [p.id, p.actual])) as SeleccionServicios;

/** Ruta (sin base) de la vista de una variante: la publicada es /propuestas/servicios/. */
export function rutaPropuestaServicios(seccion: string, letra: string): string {
  const p = propuestasServicios.find((x) => x.id === seccion);
  return !p || p.actual === letra ? '/propuestas/servicios/' : `/propuestas/servicios/${seccion}-${letra.toLowerCase()}/`;
}

/**
 * Secciones de la página Contacto con variantes de diseño y la publicada.
 * La vista /propuestas/contacto/ genera una página por variante (mismo panel
 * que la portada: components/PanelPropuestas.astro).
 * Para publicar otra variante: cambia `actual` aquí y el import
 * FormularioActual en components/PaginaContacto.astro.
 */
export type SeccionContacto = 'formulario';

export interface PropuestaContacto {
  id: SeccionContacto;
  titulo: string;
  letras: string[];
  actual: string;
  sinVariante?: string;
}

export const propuestasContacto: PropuestaContacto[] = [
  { id: 'formulario', titulo: 'Formulario', letras: ['A', 'B', 'C'], actual: 'A' },
];

export type SeleccionContacto = Record<SeccionContacto, string>;

export const seleccionContactoActual = (): SeleccionContacto =>
  Object.fromEntries(propuestasContacto.map((p) => [p.id, p.actual])) as SeleccionContacto;

/** Ruta (sin base) de la vista de una variante: la publicada es /propuestas/contacto/. */
export function rutaPropuestaContacto(seccion: string, letra: string): string {
  const p = propuestasContacto.find((x) => x.id === seccion);
  return !p || p.actual === letra ? '/propuestas/contacto/' : `/propuestas/contacto/${seccion}-${letra.toLowerCase()}/`;
}

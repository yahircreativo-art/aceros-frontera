/**
 * Utilidades de las propuestas de portada de Nosotros (components/nosotros-portada/).
 * Las tres son una escena fija (sticky) en escritorio: el logo viaja de la
 * portada a la historia según el scroll. En celular, sin JS o con
 * "reducir movimiento" se ven como dos bloques normales con el logo quieto.
 */
import { alAparecer, contar } from './scroll-progreso';

export type Caja = { x: number; y: number; s: number };

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Avance de un tramo [desde, hasta] del progreso p, de 0 a 1. */
export const tramo = (p: number, desde: number, hasta: number) => limitar((p - desde) / (hasta - desde));
export const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

/** Posición y lado de un hueco cuadrado respecto del escenario. */
export function caja(hueco: HTMLElement, escenario: HTMLElement): Caja {
  const r = hueco.getBoundingClientRect();
  const e = escenario.getBoundingClientRect();
  return { x: r.left - e.left, y: r.top - e.top, s: r.width };
}

/** ¿Se arma la escena fija? Escritorio, con JS y con movimiento. */
export const conEscena = () => window.matchMedia('(min-width: 64rem) and (prefers-reduced-motion: no-preference)').matches;

/** Cuenta las cifras una sola vez. Devuelve la función que la dispara. */
export function contador(raiz: HTMLElement) {
  let hecho = false;
  return () => {
    if (hecho) return;
    hecho = true;
    raiz.querySelectorAll<HTMLElement>('[data-cuenta]').forEach((el) => contar(el, 1100));
  };
}

/** Sin escena: las cifras cuentan cuando aparecen. */
export function contarAlAparecer(raiz: HTMLElement) {
  const datos = raiz.querySelector('[data-np-datos]');
  if (datos) alAparecer([datos], 0.4, contador(raiz));
}

/**
 * Progreso de la escena (0 → 1) mientras el escenario sticky está pegado.
 * Llama a `pintar` en cada cuadro de scroll y a `medir` al cambiar de tamaño.
 */
export function escenaFija(seccion: HTMLElement, medir: () => void, pintar: (p: number) => void) {
  let pendiente = false;
  const arriba = () => parseFloat(getComputedStyle(seccion).getPropertyValue('--np-arriba')) || 72;
  const calcular = () => {
    pendiente = false;
    const r = seccion.getBoundingClientRect();
    const recorrido = r.height - (window.innerHeight - arriba());
    pintar(limitar((arriba() - r.top) / Math.max(1, recorrido)));
  };
  const programar = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(calcular);
  };
  const remedir = () => requestAnimationFrame(() => { medir(); calcular(); });
  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', remedir);
  document.fonts?.ready.then(remedir);
  medir();
  calcular();
}

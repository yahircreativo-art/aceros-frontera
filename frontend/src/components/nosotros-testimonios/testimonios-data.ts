/**
 * Datos compartidos por las propuestas de Testimonios (página Nosotros).
 * Son las mismas reseñas de la portada: src/data/resenas.ts.
 * ⚠ Hoy son de ejemplo: las secciones muestran el aviso (AvisoEjemplo) y no
 * deben publicarse hasta cambiarlas por las reales.
 */
export { resenas5, cotaGoogle, calificacionTexto, sucursalDe, fichaGoogle } from '../resenas/resenas-data';
export { temas } from '../../data/resenas';

/** Parte un texto en palabras para animarlas una por una. */
export const palabras = (texto: string) => texto.split(/\s+/).filter(Boolean);

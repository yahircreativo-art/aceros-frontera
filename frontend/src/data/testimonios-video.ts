/**
 * Testimonios en video de la página Nosotros (nosotros-testimonios/:
 * TestimoniosA en cuadrícula, D en slider y E en reproductor con lista).
 *
 * PENDIENTE: los 3 de abajo son de EJEMPLO. Usan el mismo video de muestra
 * (fotos de las sucursales, sin personas) y nombres de relleno. Mientras
 * quede alguno con `ejemplo: true`, la sección muestra el aviso.
 *
 * Para poner los reales, por cada persona:
 * - Video: MP4 o WebM vertical (9:16, como se graba con el celular), de 30 a
 *   60 s, en public/videos/testimonios/ (ej. /videos/testimonios/juan.mp4).
 *   Que pese poco: 720 px de ancho es suficiente.
 * - Portada (`poster`): una foto del cuadro donde la persona sale bien, en
 *   public/images/testimonios/ (se convierte a WebP sola).
 * - `nombre` y `detalle` como la persona autorice que aparezcan.
 * - `cita`: una frase corta que diga en el video (tal cual la dice).
 * - Quita `ejemplo: true`.
 */
export interface TestimonioVideo {
  id: string;
  nombre: string;
  /** Oficio o empresa y ciudad: "Herrero, Tijuana". */
  detalle: string;
  /** Frase corta tomada del video. */
  cita: string;
  video: string;
  poster: string;
  /** Duración que se muestra en la tarjeta ("0:45"). */
  duracion?: string;
  ejemplo?: boolean;
}

export const testimoniosVideo: TestimonioVideo[] = [
  {
    id: 'ejemplo-1',
    nombre: 'Cliente de ejemplo 1',
    detalle: 'Oficio y ciudad',
    cita: 'Aquí va una frase corta que la persona dice en el video.',
    video: '/videos/ejemplo-evento.webm',
    poster: '/images/dsc06784.webp',
    ejemplo: true,
  },
  {
    id: 'ejemplo-2',
    nombre: 'Cliente de ejemplo 2',
    detalle: 'Empresa y ciudad',
    cita: 'Aquí va una frase corta que la persona dice en el video.',
    video: '/videos/ejemplo-evento.webm',
    poster: '/images/dsc06752.webp',
    ejemplo: true,
  },
  {
    id: 'ejemplo-3',
    nombre: 'Cliente de ejemplo 3',
    detalle: 'Oficio y ciudad',
    cita: 'Aquí va una frase corta que la persona dice en el video.',
    video: '/videos/ejemplo-evento.webm',
    poster: '/images/dsc06679.webp',
    ejemplo: true,
  },
];

export const hayVideosDeEjemplo = testimoniosVideo.some((t) => t.ejemplo);

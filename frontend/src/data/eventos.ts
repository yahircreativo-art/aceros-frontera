/**
 * Eventos de Aceros Frontera: la galería de /nosotros (components/nosotros/Eventos.astro).
 * Al abrir un evento, su tarjeta se despliega en la galería con la fecha y la información.
 *
 * PENDIENTE: todo lo de abajo es de EJEMPLO. El sitio no tiene todavía fotos,
 * videos ni fechas de eventos; se usan fotos de las sucursales y un video
 * armado con ellas.
 *
 * Cada evento:
 * - `slug`: identificador único, en minúsculas y con guiones (expo-ferretera-2026).
 * - `fecha`: AAAA-MM-DD (2026-03-14). Vacía = "Fecha por confirmar".
 * - `portada`: lo que se ve en la galería.
 * - `medios`: más fotos y videos del evento (se ven en el visor al abrirlo).
 * - `tamano` acomoda la galería: 'grande' (2×2), 'ancho' (2×1), 'alto' (1×2) o normal.
 *
 * Medios:
 * - Foto: `{ tipo: 'imagen', src: '/images/eventos/expo-1.webp' }` (public/images/eventos/; se convierte a WebP sola).
 * - Video propio: `{ tipo: 'video', src: '/videos/expo.mp4', poster: '/images/eventos/expo.webp' }` (MP4 o WebM corto en public/videos/).
 * - YouTube: `{ tipo: 'youtube', id: 'XXXXXXXXXXX' }` (lo que va después de `v=` en el enlace).
 */
export type TipoMedio = 'imagen' | 'video' | 'youtube';

export interface MedioEvento {
  tipo: TipoMedio;
  /** Imagen o archivo de video (ruta en public/). No aplica a YouTube. */
  src?: string;
  /** ID del video de YouTube. */
  id?: string;
  /** Portada de videos (en YouTube, si falta, se usa la de YouTube). */
  poster?: string;
  /** Descripción corta de la foto para lectores de pantalla. */
  alt?: string;
}

export interface Evento {
  slug: string;
  titulo: string;
  /** AAAA-MM-DD. */
  fecha?: string;
  lugar?: string;
  /** Una o dos líneas que se leen al abrir el evento. */
  resumen: string;
  descripcion?: string[];
  portada: MedioEvento;
  medios?: MedioEvento[];
  tamano?: 'grande' | 'ancho' | 'alto';
}

const EJEMPLO = 'Contenido de ejemplo: aquí va qué se hizo en el evento, quién participó y qué se presentó.';

export const eventos: Evento[] = [
  {
    slug: 'video-de-ejemplo',
    titulo: 'Video de ejemplo',
    lugar: 'Sucursales Aceros Frontera',
    resumen: EJEMPLO,
    portada: { tipo: 'video', src: '/videos/ejemplo-evento.webm', poster: '/images/hero-bg.webp' },
    medios: [
      { tipo: 'imagen', src: '/images/hero-bg.webp', alt: 'Fachada de una sucursal de Aceros Frontera' },
      { tipo: 'imagen', src: '/images/dsc06679.webp', alt: 'Línea de lámina R-72' },
      { tipo: 'imagen', src: '/images/dsc06752.webp', alt: 'Exhibición de herramienta eléctrica' },
    ],
    tamano: 'grande',
  },
  {
    slug: 'equipo-de-seguridad',
    titulo: 'Equipo de seguridad',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06784.webp', alt: 'Exhibición de equipo de seguridad' },
    tamano: 'alto',
  },
  {
    slug: 'fabricacion-de-lamina-r-72',
    titulo: 'Fabricación de lámina R-72',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06679.webp', alt: 'Línea de lámina R-72' },
  },
  {
    slug: 'inventario-de-varilla',
    titulo: 'Inventario de varilla',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06636.webp', alt: 'Varilla en inventario' },
  },
  {
    slug: 'centro-de-servicio',
    titulo: 'Centro de servicio',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06752.webp', alt: 'Exhibición de herramienta eléctrica' },
    medios: [
      { tipo: 'imagen', src: '/images/dsc06752.webp', alt: 'Exhibición de herramienta eléctrica' },
      { tipo: 'imagen', src: '/images/dsc06784.webp', alt: 'Exhibición de equipo de seguridad' },
    ],
    tamano: 'grande',
  },
  {
    slug: 'pintura-doal',
    titulo: 'Pintura Doal',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06771.webp', alt: 'Botes de pintura Doal' },
    tamano: 'alto',
  },
  {
    slug: 'anillos-para-castillos',
    titulo: 'Anillos para castillos',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/dsc06588.webp', alt: 'Anillos para castillos' },
    tamano: 'alto',
  },
  {
    slug: 'herramienta-y-ferreteria',
    titulo: 'Herramienta y ferretería',
    resumen: EJEMPLO,
    portada: { tipo: 'imagen', src: '/images/bodegones-imagenes/bodegon-ferreteria.webp', alt: 'Herramienta, pintura y equipo de ferretería' },
  },
];

/** "14 de marzo de 2026", o "Fecha por confirmar" si no hay fecha. */
export function fechaLegible(fecha?: string): string {
  if (!fecha) return 'Fecha por confirmar';
  const d = new Date(`${fecha}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? fecha : new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

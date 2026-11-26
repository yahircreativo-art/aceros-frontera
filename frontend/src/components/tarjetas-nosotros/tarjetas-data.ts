/**
 * Tarjetas de /nosotros listas para las propuestas A–E: misma fuente que la
 * cuadrícula publicada (src/data/nosotros.ts), con la ruta de la foto y del
 * enlace ya resueltas (base del sitio incluida).
 */
import { tarjetas } from '../../data/nosotros';
import { assetUrl, rutaInterna } from '../../lib/asset-url';

export interface TarjetaLista {
  id: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  foto: string;
  /** '' = sin enlace. */
  href: string;
  enlace: string;
}

const slug = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const tarjetasNosotros: TarjetaLista[] = tarjetas.map((t) => ({
  id: slug(t.titulo),
  etiqueta: t.etiqueta,
  titulo: t.titulo,
  texto: t.texto,
  foto: t.imagen ? assetUrl(t.imagen) : '',
  href: t.href ? rutaInterna(t.href) : '',
  enlace: t.enlace,
}));

export const tituloTarjetas = 'Conoce Aceros Frontera';
/** Dato real (nosotros.ts) para la cota. */
export const cotaTarjetas = 'Más de 3000 productos en existencia';

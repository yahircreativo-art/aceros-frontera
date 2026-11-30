/**
 * Datos de las propuestas de la sección portada + historia de /nosotros
 * (A–C). Solo reexporta lo que ya dice el sitio: textos de historia
 * (data/nosotros.ts), razón social (seo.json) y sucursales.
 */
import { historia } from '../../data/nosotros';
import { siteSeo } from '../../lib/seo';
import { sucursales } from '../../data/sucursales';

export const titulo = 'Tu proyecto comienza con nosotros';

export const entrada =
  'Desde herrería artística hasta los cimientos de un nuevo edificio, en Aceros Frontera encuentras los productos que necesitas.';

/** "Nuestra historia" y sus párrafos (el primero ya es la entrada de la portada). */
export const historiaTitulo = historia.titulo;
export const historiaParrafos = historia.parrafos.slice(1);
export const razonSocial = siteSeo.legalName;

/** Cifras del texto de historia ("más de 25 años", "más de 3000 productos") y las sucursales. */
export const datos = [
  { cifra: 25, mas: true, texto: 'años de experiencia' },
  { cifra: 3000, mas: true, texto: 'productos en existencia' },
  { cifra: sucursales.length, mas: false, texto: 'sucursales en Baja California' },
];

const ciudades = [...new Set(sucursales.map((s) => s.ciudad))];
/** "6 sucursales en Tijuana, Mexicali y Ensenada" */
export const cobertura = `${sucursales.length} sucursales en ${ciudades.slice(0, -1).join(', ')} y ${ciudades.at(-1)}`;

/**
 * Tarjetas de la propuesta A (carrusel). Cada texto sale del sitio: historia
 * (data/nosotros.ts), tarjetas de Nosotros y la descripción de los servicios.
 * Las fotos son de ejemplo: cámbialas por propias de cada tema.
 */
export const tarjetasHistoria = [
  { titulo: 'Más de 25 años', detalle: 'De experiencia', foto: '/images/dsc06752.webp', texto: historia.parrafos[1] },
  { titulo: 'Más de 3000 productos', detalle: 'En existencia', foto: '/images/dsc06636.webp', texto: 'Perfiles, lámina, varilla, tubería, ferretería y herramienta de las mejores marcas, con cotización por WhatsApp.' },
  { titulo: `${sucursales.length} sucursales`, detalle: `${ciudades.slice(0, -1).join(', ')} y ${ciudades.at(-1)}`, foto: '/images/hero-bg.webp', texto: `Con ${sucursales.length} sucursales y centros de distribución en ${ciudades.slice(0, -1).join(', ')} y ${ciudades.at(-1)}, proveemos acero a todo Baja California.` },
  { titulo: 'Fabricación a la medida', detalle: 'Armex, estribos y lámina', foto: '/images/dsc06679.webp', texto: 'Fabricación de armex y lámina a la medida, corte de placa, entrega en obra y centro de servicio autorizado.' },
  { titulo: 'Centro de servicio', detalle: 'Makita, Bosch y Lincoln Electric', foto: '/images/dsc06784.webp', texto: 'Venta y reparación de herramienta y maquinaria. Centro de servicio autorizado de Makita, Bosch y Lincoln Electric.' },
  { titulo: 'Del taller a la obra', detalle: 'Herrería y construcción', foto: '/images/dsc06588.webp', texto: historia.parrafos[0] },
];

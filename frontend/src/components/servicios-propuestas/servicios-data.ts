/**
 * Servicios de Aceros Frontera: una sola fuente para la sección publicada
 * (home/Servicios.astro) y las propuestas Servicios G, H e I.
 * Los `id` son anclas públicas (/#corte-de-placa…): no los cambies sin revisar los enlaces.
 */
import { assetUrl } from '../../lib/asset-url';
import { whatsappUrl } from '../../lib/seo';
import type { PictogramName } from '../ui/Pictogram.astro';

export interface Servicio {
  id: string;
  titulo: string;
  /** Tipo de servicio (etiqueta corta de las tarjetas). */
  tipo: string;
  descripcion: string;
  /** Una línea, para índices y portadas (misma que el mega menú). */
  resumen: string;
  /** Ficha del servicio. Sale solo de `descripcion`: no agregues datos que no estén confirmados. */
  ficha: { etiqueta: string; valor: string }[];
  imagen: string;
  /** Pictograma de marca para las propuestas de línea. */
  pictograma: PictogramName;
}

export const servicios: Servicio[] = [
  {
    id: 'fabricacion-de-lamina',
    titulo: 'Fabricación de lámina',
    tipo: 'Fabricación',
    descripcion:
      'Rolamos lámina acanalada R-72 y steel deck para techos, muros y entrepisos, cortada al largo exacto que necesitas.',
    resumen: 'Lámina R-72 y steel deck a la medida.',
    ficha: [
      { etiqueta: 'Perfiles', valor: 'R-72 y steel deck' },
      { etiqueta: 'Uso', valor: 'Techos, muros y entrepisos' },
      { etiqueta: 'Largo', valor: 'Al largo exacto que necesitas' },
    ],
    imagen: assetUrl('/images/dsc06679.webp'),
    pictograma: 'lamina',
  },
  {
    id: 'fabricacion-de-armex',
    titulo: 'Armex',
    tipo: 'Fabricación',
    descripcion:
      'Armados de varilla para castillos, cadenas y trabes, en medidas estándar y a la medida de tu proyecto, listos para colocar.',
    resumen: 'Armados de varilla listos para obra.',
    ficha: [
      { etiqueta: 'Uso', valor: 'Castillos, cadenas y trabes' },
      { etiqueta: 'Medidas', valor: 'Estándar y a la medida' },
      { etiqueta: 'Entrega', valor: 'Listo para colocar' },
    ],
    imagen: assetUrl('/images/dsc06636.webp'),
    pictograma: 'varilla',
  },
  {
    id: 'estribos',
    titulo: 'Estribos',
    tipo: 'Fabricación',
    descripcion:
      'Estribos y anillos doblados en serie con medidas uniformes, listos para armar castillos y columnas y adelantar tu colado.',
    resumen: 'Estribos y anillos doblados en serie.',
    ficha: [
      { etiqueta: 'Piezas', valor: 'Estribos y anillos' },
      { etiqueta: 'Proceso', valor: 'Doblado en serie, medidas uniformes' },
      { etiqueta: 'Uso', valor: 'Castillos y columnas' },
    ],
    imagen: assetUrl('/images/dsc06588.webp'),
    pictograma: 'malla',
  },
  {
    id: 'corte-de-placa',
    titulo: 'Corte de placa',
    tipo: 'Corte a medida',
    descripcion: 'Corte de placa de acero A36 en 3/16″, 1/4″, 5/16″, 3/8″, 1/2″, 5/8″, 3/4″ y 1″.',
    resumen: 'Placa A36 cortada a tu especificación.',
    ficha: [
      { etiqueta: 'Material', valor: 'Acero A36' },
      { etiqueta: 'Espesores', valor: '3/16″, 1/4″, 5/16″, 3/8″, 1/2″, 5/8″, 3/4″ y 1″' },
    ],
    imagen: assetUrl('/images/dsc06752.webp'),
    pictograma: 'placa',
  },
  {
    id: 'venta-y-distribucion',
    titulo: 'Distribución de acero',
    tipo: 'Distribución',
    descripcion:
      'Con 6 sucursales y centros de distribución en Tijuana, Mexicali y Ensenada, proveemos acero a todo Baja California.',
    resumen: 'Acero a todo Baja California desde 6 sucursales.',
    ficha: [
      { etiqueta: 'Sucursales', valor: '6' },
      { etiqueta: 'Cobertura', valor: 'Tijuana, Mexicali y Ensenada' },
    ],
    imagen: assetUrl('/images/hero-bg.webp'),
    pictograma: 'viga',
  },
  {
    id: 'venta-y-servicio-de-herramienta',
    titulo: 'Centro de servicio autorizado',
    tipo: 'Servicio técnico',
    descripcion: 'Venta y reparación de herramienta y maquinaria. Centro de servicio autorizado de Makita, Bosch y Lincoln Electric.',
    resumen: 'Makita, Bosch y Lincoln Electric.',
    ficha: [
      { etiqueta: 'Servicio', valor: 'Venta y reparación de herramienta y maquinaria' },
      { etiqueta: 'Marcas', valor: 'Makita, Bosch y Lincoln Electric' },
    ],
    imagen: assetUrl('/images/dsc06784.webp'),
    pictograma: 'taladro',
  },
];

/** Servicios con bloque propio en /servicios (el centro de servicio usa home/CentroServicio.astro). */
export const ID_CENTRO = 'venta-y-servicio-de-herramienta';
export const serviciosDetalle = servicios.filter((s) => s.id !== ID_CENTRO);

/** Enlace "Solicitar información" de cada servicio. */
export const infoUrl = (s: Servicio) => whatsappUrl(`Hola, quiero información sobre el servicio de ${s.titulo}.`);

/** Dato real para la cota. */
export const cotaServicios = `${servicios.length} servicios para tu obra o taller`;

/** Encabezado de la sección "Infraestructura que respalda" (home/Servicios.astro y propuestas F–J). */
export const encabezado = {
  titulo: 'Infraestructura que respalda',
  descripcion: 'Cobertura, versatilidad en transformación y soporte técnico para optimizar tus tiempos y reducir mermas.',
};

/** Centro de servicio autorizado (sección "Reparación y garantía" de /servicios y sus propuestas). */
export const centro = {
  titulo: 'Reparación y garantía de tu herramienta',
  descripcion: 'Diagnóstico, mantenimiento y refacciones originales para la herramienta que usas todos los días.',
  puntos: ['Herramienta eléctrica e inalámbrica', 'Refacciones originales', 'Garantía de fábrica', 'Mantenimiento preventivo'],
  marcas: ['Makita', 'Bosch', 'Lincoln Electric'],
  imagen: assetUrl('/images/dsc06784.webp'),
  alt: 'Taller del centro de servicio autorizado de Aceros Frontera',
  whatsapp: whatsappUrl('Hola, quiero agendar un servicio para mi herramienta.'),
};

/** Marcas del centro de servicio en una frase ("Makita, Bosch y Lincoln Electric"), para la cota. */
export const marcasCentro =
  centro.marcas.length > 1 ? `${centro.marcas.slice(0, -1).join(', ')} y ${centro.marcas.at(-1)}` : centro.marcas[0];

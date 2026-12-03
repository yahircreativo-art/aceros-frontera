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
    /* Texto confirmado en el sitio (Contacto y Preguntas): servicio a domicilio en las 3 ciudades. */
    id: 'servicio-a-domicilio',
    titulo: 'Servicio a domicilio',
    tipo: 'Entrega',
    descripcion:
      'Contamos con servicio a domicilio en Tijuana, Mexicali y Ensenada. Pregunta por la entrega de tu material cuando cotices.',
    resumen: 'Entrega de tu material en Tijuana, Mexicali y Ensenada.',
    ficha: [
      { etiqueta: 'Cobertura', valor: 'Tijuana, Mexicali y Ensenada' },
      { etiqueta: 'Cómo pedirlo', valor: 'Pregunta por la entrega al cotizar' },
    ],
    imagen: assetUrl('/images/bodegones-imagenes/bodegon-construccion.webp'),
    pictograma: 'camion',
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

/** Servicios con pestaña o bloque en el detalle de /servicios (todos, también el centro de servicio). */
export const serviciosDetalle = servicios;
/** Ancla de la sección "Reparación y garantía" de /servicios (home/CentroServicio.astro y sus propuestas).
    No es el id del servicio: ese lo usa su pestaña del detalle. */
export const ID_CENTRO = 'reparacion-y-garantia';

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
  /** Lo que incluye. En /servicios (home/CentroServicio.astro) cada uno se despliega con su `texto`
      y un botón de WhatsApp con su `mensaje`.
      PENDIENTE: los textos se armaron solo con lo confirmado (marcas, diagnóstico, mantenimiento,
      refacciones originales y garantía); confírmalos con el centro de servicio. No agregues tiempos ni costos. */
  puntos: [
    {
      titulo: 'Herramienta eléctrica e inalámbrica',
      texto: 'Reparamos herramienta eléctrica y de batería Makita y Bosch, y equipo para soldar Lincoln Electric. Empezamos con un diagnóstico para saber qué tiene.',
      mensaje: 'Hola, quiero reparar mi herramienta eléctrica o inalámbrica.',
    },
    {
      titulo: 'Refacciones originales',
      texto: 'En cada reparación usamos refacciones originales de la marca. Si buscas una pieza en especial, pregúntanos por ella.',
      mensaje: 'Hola, busco una refacción original para mi herramienta.',
    },
    {
      titulo: 'Garantía de fábrica',
      texto: 'Como centro de servicio autorizado de Makita, Bosch y Lincoln Electric, atendemos la garantía de fábrica de tu herramienta. Pregunta qué necesitas llevar.',
      mensaje: 'Hola, quiero hacer válida la garantía de fábrica de mi herramienta.',
    },
    {
      titulo: 'Mantenimiento preventivo',
      texto: 'Revisamos y damos mantenimiento a tu herramienta antes de que falle, para que no se detenga tu trabajo. Pregunta cada cuánto conviene según el uso que le das.',
      mensaje: 'Hola, quiero agendar mantenimiento preventivo para mi herramienta.',
    },
  ],
  marcas: ['Makita', 'Bosch', 'Lincoln Electric'],
  imagen: assetUrl('/images/dsc06784.webp'),
  alt: 'Taller del centro de servicio autorizado de Aceros Frontera',
  whatsapp: whatsappUrl('Hola, quiero agendar un servicio para mi herramienta.'),
};

/** Marcas del centro de servicio en una frase ("Makita, Bosch y Lincoln Electric"), para la cota. */
export const marcasCentro =
  centro.marcas.length > 1 ? `${centro.marcas.slice(0, -1).join(', ')} y ${centro.marcas.at(-1)}` : centro.marcas[0];

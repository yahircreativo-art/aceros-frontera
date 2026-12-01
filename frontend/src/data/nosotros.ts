/**
 * Contenido de la página /nosotros.
 *
 * IMÁGENES: colócalas en public/images/nosotros/ y escribe aquí la ruta,
 * por ejemplo imagen: '/images/nosotros/equipo.webp'. Mientras una imagen
 * esté vacía se muestra el fondo metálico de marca en su lugar.
 *
 * TEXTOS: revisa los marcados con "PENDIENTE"; son textos provisionales
 * escritos a partir de lo que ya dice el sitio y conviene sustituirlos por
 * los de la empresa.
 */

export const historia = {
  titulo: 'Nuestra historia',
  /* Textos de acerosfrontera.com. PENDIENTE: ampliar con la historia de la empresa. */
  parrafos: [
    'Su proyecto comienza con nosotros. Desde herrería artística hasta los cimientos de un nuevo edificio, en Aceros Frontera encontrará los productos que usted necesita.',
    'Con más de 25 años de experiencia, más de 3000 productos en existencia y 6 sucursales en Tijuana, Mexicali y Ensenada, somos la mejor opción en servicio, precio y calidad para la industria metalmecánica y de la construcción.',
  ],
  imagen: '',
  imagenAlt: 'Equipo de Aceros Frontera',
};

export interface TarjetaNosotros {
  etiqueta: string;
  titulo: string;
  texto: string;
  imagen: string;
  /** Destino del enlace "Leer más"; vacío oculta el enlace. */
  href: string;
  enlace: string;
}

export const tarjetas: TarjetaNosotros[] = [
  {
    etiqueta: 'Equipo',
    titulo: 'Nuestro equipo',
    /* PENDIENTE */
    texto: 'Personal de mostrador, almacén y reparto que conoce el acero y la herramienta, listo para asesorarte en cada sucursal.',
    imagen: '/images/dsc06679.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '/contacto',
    enlace: 'Contactar al equipo',
  },
  {
    etiqueta: 'Empresa',
    titulo: 'Misión y visión',
    /* PENDIENTE: misión y visión oficiales. */
    texto: 'Ser la mejor opción en servicio, precio y calidad para la industria metalmecánica y de la construcción en Baja California.',
    imagen: '/images/hero-bg.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '',
    enlace: 'Leer más',
  },
  {
    etiqueta: 'Trayectoria',
    titulo: 'Nuestra historia',
    /* PENDIENTE */
    texto: 'Sucursales en Tijuana, Mexicali y Ensenada que abastecen de acero, ferretería y herramienta a toda la región.',
    imagen: '/images/dsc06636.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '/sucursales',
    enlace: 'Ver sucursales',
  },
  {
    etiqueta: 'Obras',
    titulo: 'Nuestros proyectos',
    /* PENDIENTE */
    texto: 'Naves industriales, edificios, vivienda y herrería artística construidos con material de Aceros Frontera.',
    imagen: '/images/bodegones-imagenes/bodegon-construccion.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '',
    enlace: 'Ver proyectos',
  },
  {
    etiqueta: 'Productos',
    titulo: 'Catálogo',
    texto: 'Perfiles, lámina, varilla, tubería, ferretería y herramienta de las mejores marcas, con cotización por WhatsApp.',
    imagen: '/images/dsc06784.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '/catalogo',
    enlace: 'Ver catálogo',
  },
  {
    etiqueta: 'Servicios',
    titulo: 'Nuestros servicios',
    texto: 'Fabricación de armex y lámina a la medida, corte de placa, entrega en obra y centro de servicio autorizado.',
    imagen: '/images/dsc06752.webp', // Foto de ejemplo: cámbiala por una propia de esta tarjeta.
    href: '/servicios',
    enlace: 'Ver servicios',
  },
];

export interface HitoNosotros {
  /** Año del hito. PENDIENTE: vacío mientras no tengamos la fecha real; entonces se muestra `etapa`. */
  anio: string;
  etapa: string;
  titulo: string;
  texto: string;
  imagen: string;
}

/**
 * Línea de tiempo de /nosotros (components/nosotros/LineaTiempo.astro).
 * PENDIENTE: acerosfrontera.com no publica fechas ni hitos. Los textos salen
 * de lo que ya dice el sitio; falta poner el año de cada hito (`anio`) y
 * confirmar el orden con la empresa. Las fotos son de ejemplo.
 */
export const lineaTiempo: HitoNosotros[] = [
  {
    anio: '',
    etapa: 'El comienzo',
    titulo: 'Más de 25 años en el acero',
    texto: 'Desde herrería artística hasta los cimientos de un nuevo edificio: más de 25 años de experiencia en la industria del acero en Baja California.',
    imagen: '/images/hero-bg.webp',
  },
  {
    anio: '',
    etapa: 'Inventario',
    titulo: 'Más de 3000 productos',
    texto: 'El inventario más extenso de la región: perfiles, lámina, varilla, tubería, ferretería y herramienta de las mejores marcas.',
    imagen: '/images/dsc06636.webp',
  },
  {
    anio: '',
    etapa: 'Fabricación',
    titulo: 'Fabricamos a la medida',
    texto: 'Somos fabricantes de armex, anillos para castillos, lámina para techo R-72 y lámina steel deck, además de corte de placa.',
    imagen: '/images/dsc06679.webp',
  },
  {
    anio: '',
    etapa: 'Centro de servicio',
    titulo: 'Venta y reparación',
    texto: 'Venta y servicio de reparación de maquinaria. Centro de servicio autorizado de Makita, Bosch y Lincoln Electric.',
    imagen: '/images/dsc06784.webp',
  },
  {
    anio: '',
    etapa: 'Hoy',
    titulo: '6 sucursales en Baja California',
    texto: 'Sucursales y centros de distribución en Tijuana, Mexicali y Ensenada que proveen acero a todo el estado.',
    imagen: '/images/dsc06752.webp',
  },
];

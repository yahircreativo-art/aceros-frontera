/**
 * Datos de las propuestas de formulario de cotización (/contacto).
 * Materiales = las 7 familias del sitio (data/familias.ts) + herramienta + otro.
 * El nombre de cada familia se usa como "Categoría" en el bloque que lee
 * respond.io (lib/seo.ts → conCategoria): las de acero salen como Material,
 * Ferretería como Accesorio y Herramienta como Herramienta.
 */
import { familias } from '../../data/familias';
import { sucursales, sucursalesPorCantidad } from '../../data/sucursales';
import { siteSeo } from '../../lib/seo';
import type { PictogramName } from '../ui/Pictogram.astro';

export interface MaterialFormulario {
  /** Valor que viaja en el mensaje y como categoría de respond.io. */
  valor: string;
  corto: string;
  icono: PictogramName;
  items: string[];
}

export const materiales: MaterialFormulario[] = [
  ...familias.map((f) => ({ valor: f.titulo, corto: f.corto, icono: f.icono as PictogramName, items: f.items })),
  /* Marcas que el sitio ya menciona (centro de servicio y catálogo). */
  { valor: 'Herramienta', corto: 'Herramienta', icono: 'taladro', items: ['Makita', 'Bosch', 'Lincoln Electric', 'Truper'] },
];

/** Valor de la opción "Otro" (muestra el campo para escribirlo). */
export const OTRO = 'Otro';

export const opcionesSucursal = sucursales.map((s) => s.nombre);

/**
 * Ciudades con sus sucursales (de la ciudad con más sucursales a la que tiene
 * menos, como en Contacto), para "Ciudad de preferencia" y las sucursales
 * sugeridas de los formularios A y C (CiudadSucursal.astro). `valor` es el nombre completo que va en el
 * mensaje; `corto` quita "Sucursal" y la ciudad ("Sucursal Ensenada Hidalgo" → "Hidalgo").
 */
export const ciudadesSucursal = [...new Set(sucursalesPorCantidad().map((s) => s.ciudad))].map((ciudad) => ({
  ciudad,
  sucursales: sucursales
    .filter((s) => s.ciudad === ciudad)
    .map((s) => ({
      valor: s.nombre,
      corto: s.nombre.replace(/^Sucursal /, '').replace(new RegExp(`^${ciudad} `), '') || s.nombre,
      direccion: `${s.direccion}, ${s.colonia}`,
    })),
}));

export const contactoDirecto = {
  telefono: siteSeo.phone,
  telefonoHref: `tel:${siteSeo.phoneHref}`,
  whatsapp: siteSeo.whatsappDisplay,
  correo: siteSeo.email,
};

export const cotaFormulario = `${sucursales.length} sucursales en Tijuana, Mexicali y Ensenada`;

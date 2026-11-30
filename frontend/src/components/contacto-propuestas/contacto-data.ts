/**
 * Datos y utilidades compartidas por las propuestas de contacto
 * (ContactoC, F y G). Todas envían por WhatsApp, igual que el formulario actual
 * (src/components/contacto/Cotizacion.astro): no hay servidor de correo.
 */
import { siteSeo, whatsappUrl } from '../../lib/seo';
import { sucursales, sucursalesPorCantidad, telHref, rutaUrl, mapaEmbed } from '../../data/sucursales';
import { familias } from '../../data/familias';
import { assetUrl } from '../../lib/asset-url';

export { siteSeo, whatsappUrl, sucursales, telHref, rutaUrl, mapaEmbed, familias };

export const icono = (nombre: string) => `${assetUrl('/icons.svg')}#${nombre}`;
/* Contacto muestra las ciudades de más a menos sucursales: Tijuana (3), Ensenada (2), Mexicali (1). */
const enOrden = sucursalesPorCantidad();
export const ciudades = [...new Set(enOrden.map((s) => s.ciudad))];
export const waBase = `https://wa.me/${siteSeo.whatsapp}?text=`;

/**
 * ⚠ FOTOS DE PRUEBA: son fotos de material de la galería del sitio, no de
 * cada sucursal. Cámbialas por la fachada de cada una cuando las tengan
 * (mismo id que en src/data/sucursales.ts).
 */
const fotosPrueba = ['dsc06636', 'dsc06588', 'dsc06679', 'dsc06752', 'dsc06771', 'dsc06784'].map((f) => assetUrl(`/images/${f}.webp`));
const fotoPrueba: Record<string, string> = Object.fromEntries(sucursales.map((s, i) => [s.id, fotosPrueba[i % fotosPrueba.length]]));

/** Correo y teléfonos generales (src/data/seo.json). */
export const contactoGeneral = {
  telefono: siteSeo.phone,
  telefonoHref: `tel:${siteSeo.phoneHref}`,
  whatsapp: siteSeo.whatsapp.replace(/^52(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'),
  whatsappHref: whatsappUrl(),
  correo: siteSeo.email,
  correoHref: `mailto:${siteSeo.email}`,
};

/** Datos de sucursal que necesita el navegador (horario, ubicación). */
export const sucursalesCliente = enOrden.map((s) => ({
  id: s.id,
  nombre: s.nombre.replace('Sucursal ', ''),
  ciudad: s.ciudad,
  direccion: `${s.direccion}, ${s.colonia}`,
  telefono: s.telefonos[0],
  tel: telHref(s.telefonos[0]),
  horarios: s.horarios,
  lat: s.coordenadas.lat,
  lng: s.coordenadas.lng,
  ruta: rutaUrl(s),
  mapa: mapaEmbed(s),
  /** Todos los teléfonos de la sucursal, con su liga tel:. */
  telefonos: s.telefonos.map((t) => ({ numero: t, href: telHref(t) })),
  foto: fotoPrueba[s.id] ?? fotosPrueba[0],
  /* Acciones directas. Las sucursales no tienen WhatsApp ni correo propios:
     van al general con la sucursal ya escrita en el mensaje o el asunto. */
  marcar: telHref(s.telefonos[0]),
  whatsapp: whatsappUrl(`Hola, quiero información de la ${s.nombre}.`),
  correo: `mailto:${siteSeo.email}?subject=${encodeURIComponent(`Información: ${s.nombre}`)}`,
}));
export type SucursalCliente = (typeof sucursalesCliente)[number];

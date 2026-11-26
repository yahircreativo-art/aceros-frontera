/**
 * Datos compartidos por las propuestas de la sección Marcas (MarcasA…E).
 * Los logos salen de public/images/empresas (lib/empresas.ts). Aquí solo se
 * limpia el nombre que se muestra: el archivo se llama
 * "logos-aliados-autorizados-<marca>.webp".
 */
import { obtenerEmpresasAliadas } from '../../lib/empresas';
import { whatsappUrl } from '../../lib/seo';

/** Nombre como lo escribe cada marca (clave = parte final del archivo, sin guiones). */
const NOMBRES: Record<string, string> = {
  axtech: 'AX Tech',
  byp: 'BYP',
  deacero: 'DeAcero',
  dewalt: 'DeWalt',
  'gram bel': 'Gram-Bel',
  lincolnelectric: 'Lincoln Electric',
  perfileslmgalvasid: 'Perfiles LM Galvasid',
  philips: 'Phillips',
};

export interface Marca {
  nombre: string;
  imagen: string;
}

const limpiar = (nombre: string) => {
  const clave = nombre.toLowerCase().replace(/^logos aliados autorizados\s*/, '').trim();
  return NOMBRES[clave] ?? clave.replace(/\b\p{L}/gu, (l) => l.toUpperCase());
};

export const marcas: Marca[] = obtenerEmpresasAliadas()
  .map((e) => ({ nombre: limpiar(e.nombre), imagen: e.imagen }))
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

export const cotaMarcas = `${marcas.length} marcas de acero, herramienta y ferretería`;

export const preguntarMarca = whatsappUrl('Hola, quiero saber si manejan esta marca: ');

/** Parte una lista en grupos de `n` (pisos del edificio, hileras del muro…). */
export function enGrupos<T>(lista: T[], n: number): T[][] {
  return Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));
}

/**
 * Preguntas frecuentes: una sola fuente para las propuestas Preguntas D y E.
 * Las respuestas salen de datos que ya están en el sitio (sucursales.ts,
 * seo.json, servicios-data.ts, logos de marcas). No agregues aquí datos que
 * la empresa no haya confirmado (formas de pago, facturación, costos de envío):
 * cuando los tengan, súmalos como preguntas nuevas.
 */
import { sucursales } from '../../data/sucursales';
import { siteSeo, whatsappUrl } from '../../lib/seo';
import { rutaInterna } from '../../lib/asset-url';
import { obtenerEmpresasAliadas } from '../../lib/empresas';
import { servicios } from '../servicios-propuestas/servicios-data';

export type TemaPregunta = 'Compras' | 'Sucursales' | 'Servicios';

export interface Pregunta {
  id: string;
  tema: TemaPregunta;
  pregunta: string;
  respuesta: string;
  enlace?: { texto: string; href: string; externo?: boolean };
}

const ciudades = [...new Set(sucursales.map((s) => s.ciudad))];
const listaCiudades = `${ciudades.slice(0, -1).join(', ')} y ${ciudades.at(-1)}`;
const domingo = sucursales.filter((s) => s.horarios.some((h) => h.dias === 'Domingo'));
const placa = servicios.find((s) => s.id === 'corte-de-placa');
const totalMarcas = obtenerEmpresasAliadas().length;

export const preguntas: Pregunta[] = [
  {
    id: 'como-cotizar',
    tema: 'Compras',
    pregunta: '¿Cómo pido una cotización?',
    respuesta: `Por WhatsApp al ${siteSeo.whatsappDisplay}. Mándanos tu lista de materiales con medidas y cantidades. En el catálogo en línea también puedes armar tu lista y enviarla por WhatsApp con un botón.`,
    enlace: { texto: 'Cotizar por WhatsApp', href: whatsappUrl(), externo: true },
  },
  {
    id: 'mayoreo-menudeo',
    tema: 'Compras',
    pregunta: '¿Venden por mayoreo y menudeo?',
    respuesta: 'Sí, vendemos por mayoreo y menudeo para la industria metalmecánica, la construcción y tu taller o tu casa.',
  },
  {
    id: 'medidas-pesos',
    tema: 'Compras',
    pregunta: '¿Dónde veo las medidas y el peso de cada perfil?',
    respuesta: 'En el catálogo, cada familia de acero tiene su tabla de medidas con el peso teórico por pieza, para que calcules tu material antes de cotizar.',
    enlace: { texto: 'Ver catálogo', href: rutaInterna('/catalogo') },
  },
  {
    id: 'marcas',
    tema: 'Compras',
    pregunta: '¿Qué marcas manejan?',
    respuesta: `Trabajamos con ${totalMarcas} marcas de acero, herramienta y ferretería, entre ellas DeAcero, Prolamsa, Makita, Bosch, DeWalt, Milwaukee y Lincoln Electric. Si buscas una marca en particular, pregúntanos.`,
  },
  {
    id: 'sucursales',
    tema: 'Sucursales',
    pregunta: '¿Dónde están sus sucursales?',
    respuesta: `Tenemos ${sucursales.length} sucursales en ${listaCiudades}: ${sucursales.map((s) => s.nombre.replace('Sucursal ', '')).join(', ')}.`,
    enlace: { texto: 'Ver sucursales y cómo llegar', href: rutaInterna('/sucursales') },
  },
  {
    id: 'horario',
    tema: 'Sucursales',
    pregunta: '¿Qué horario tienen?',
    respuesta: `De lunes a viernes de 7:30 a 17:30 y sábado de 7:30 a 14:00. ${domingo.length ? `El domingo abre solo ${domingo.map((s) => s.nombre).join(' y ')}, de 8:00 a 13:00.` : ''}`.trim(),
  },
  {
    id: 'entregas',
    tema: 'Sucursales',
    pregunta: '¿Entregan el material en mi obra?',
    respuesta: `Contamos con servicio a domicilio en ${listaCiudades}. Pregunta por la entrega de tu material al cotizar.`,
    enlace: { texto: 'Preguntar por la entrega', href: whatsappUrl('Hola, quiero saber si pueden entregar material en mi obra.'), externo: true },
  },
  {
    id: 'corte-placa',
    tema: 'Servicios',
    pregunta: '¿Cortan placa a la medida?',
    respuesta: placa ? `Sí. ${placa.descripcion}` : 'Sí, cortamos placa de acero a la medida.',
  },
  {
    id: 'armex',
    tema: 'Servicios',
    pregunta: '¿Fabrican armex y estribos?',
    respuesta: 'Sí. Armamos varilla para castillos, cadenas y trabes en medidas estándar y a la medida, y doblamos estribos y anillos en serie, listos para colocar.',
  },
  {
    id: 'lamina',
    tema: 'Servicios',
    pregunta: '¿Hacen lámina al largo que necesito?',
    respuesta: 'Sí. Rolamos lámina acanalada R-72 y steel deck para techos, muros y entrepisos, cortada al largo exacto de tu proyecto.',
  },
  {
    id: 'reparacion',
    tema: 'Servicios',
    pregunta: '¿Reparan herramienta?',
    respuesta: 'Sí. Somos centro de servicio autorizado de Makita, Bosch y Lincoln Electric para venta y reparación de herramienta y maquinaria.',
  },
];

export const temas: TemaPregunta[] = ['Compras', 'Sucursales', 'Servicios'];
export const cotaPreguntas = `${preguntas.length} respuestas sobre compras, sucursales y servicios`;
export const preguntarOtra = (texto = '') => whatsappUrl(texto ? `Hola, tengo una pregunta: ${texto}` : 'Hola, tengo una pregunta.');

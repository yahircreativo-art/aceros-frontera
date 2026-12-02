/**
 * Lógica compartida de los formularios de cotización (contacto-formulario/*).
 * No hay backend de correo: al enviar se abre WhatsApp con la solicitud.
 *
 * Campos (atributo name): nombre, correo, telefono, empresa (opcional),
 * material (casillas o <select>; puede ser varios), material_otro, medidas,
 * ciudad, sucursal (<select> o radios), mensaje. Cada opción de material puede llevar data-familia (la
 * categoría para respond.io) y data-texto (cómo se escribe en el mensaje).
 * Un elemento [data-fc-otro] se muestra solo si se eligió "Otro". Si el
 * formulario lleva CiudadSucursal.astro, se enlaza aquí (enlazarSucursales).
 *
 * Validación (enlazarFormulario): nombre solo con letras, correo con formato
 * válido (y aviso de erratas como "gmial.com" o ".con"), teléfono de 10
 * dígitos (México, o EE. UU. con +1) y al menos un material. Cada error sale
 * en texto debajo de su campo (clase .fc-error, en global.css) y el botón de
 * enviar se ve bloqueado (aria-disabled) mientras falte algo; si se presiona,
 * se marcan todos los errores y la página baja al primero.
 */
import { conCategoria, whatsappUrl } from './seo';

const OTRO = 'Otro';

/** Opciones de material elegidas (casillas marcadas u opciones seleccionadas). */
function elegidas(form: HTMLFormElement): HTMLElement[] {
  return [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name="material"]')].flatMap<HTMLElement>((el) =>
    el instanceof HTMLSelectElement ? [...el.selectedOptions].filter((o) => o.value) : el.checked ? [el] : [],
  );
}

const valor = (el: HTMLElement) => (el as HTMLInputElement).value;

export function mensajeCotizacion(form: HTMLFormElement): string {
  const d = new FormData(form);
  const texto = (k: string) => String(d.get(k) ?? '').trim();
  const opciones = elegidas(form);
  const conOtro = opciones.some((o) => valor(o) === OTRO);
  const lista = opciones.filter((o) => valor(o) !== OTRO).map((o) => o.dataset.texto || valor(o));
  if (conOtro && texto('material_otro')) lista.push(texto('material_otro'));
  const categorias = opciones.filter((o) => valor(o) !== OTRO).map((o) => o.dataset.familia || valor(o));

  const lineas = [
    'Hola, quiero solicitar una cotización.',
    `Nombre: ${texto('nombre')}`,
    texto('empresa') && `Empresa: ${texto('empresa')}`,
    `Teléfono: ${texto('telefono')}`,
    `Correo: ${texto('correo')}`,
    lista.length && `Material: ${lista.join(', ')}`,
    texto('medidas') && `Medidas y cantidad: ${texto('medidas')}`,
    texto('ciudad') && `Ciudad: ${texto('ciudad')}`,
    texto('sucursal') && `Sucursal: ${texto('sucursal').replace(/^Sucursal /, '')}`,
    texto('mensaje') && `Detalles: ${texto('mensaje')}`,
  ].filter(Boolean);
  return conCategoria(lineas.join('\n'), ...[...new Set(categorias)]);
}

/**
 * Enlaza un formulario: "Otro", validación de material y envío por WhatsApp.
 * alCambiar recibe el mensaje actual en cada cambio (para vistas previas).
 */
export function enlazarFormulario(form: HTMLFormElement, alCambiar?: (mensaje: string) => void) {
  const otro = form.querySelector<HTMLElement>('[data-fc-otro]');
  const campoOtro = form.querySelector<HTMLInputElement>('[name="material_otro"]');
  const casillas = [...form.querySelectorAll<HTMLInputElement>('input[name="material"]')];
  const enviar = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Los avisos los da este módulo, en español y debajo de cada campo (no los globos del navegador). */
  form.noValidate = true;
  enlazarSucursales(form);
  const campos = [...form.querySelectorAll<Campo>('input:not([type="checkbox"]):not([type="radio"]), select, textarea')].filter((c) => c.name);
  for (const c of campos) {
    const limite = LIMITES[c.name];
    if (limite && !(c instanceof HTMLSelectElement) && c.maxLength < 0) c.maxLength = limite;
    if (c.name === 'correo') { c.setAttribute('autocapitalize', 'none'); c.spellcheck = false; }
  }

  /* Un aviso por campo, justo debajo; el de los materiales, debajo de todas las casillas. */
  const avisos = new Map<Campo | 'material', HTMLElement>();
  for (const c of campos) avisos.set(c, crearAviso(c, c));
  const grupo = casillas.length ? contenedorComun(casillas) : null;
  if (grupo) avisos.set('material', crearAviso(grupo, ...casillas));

  /* Resumen junto al botón, para quien no ve el campo marcado (queda arriba). */
  const resumen = document.createElement('p');
  resumen.className = 'fc-resumen';
  resumen.setAttribute('role', 'status');
  resumen.hidden = true;
  enviar?.insertAdjacentElement('afterend', resumen);

  const visible = (c: Campo) => !c.disabled && !c.closest('[hidden]');
  const mostrar = (clave: Campo | 'material', mensaje: string) => {
    const aviso = avisos.get(clave);
    if (!aviso) return;
    aviso.textContent = mensaje;
    aviso.hidden = !mensaje;
    for (const c of clave === 'material' ? casillas : [clave]) {
      if (mensaje) c.setAttribute('aria-invalid', 'true');
      else c.removeAttribute('aria-invalid');
    }
  };
  /* Las casillas cuentan solo si están a la vista (en un formulario por pasos pueden estar en otro paso). */
  const errorMaterial = () => (casillas.length && !casillas[0].closest('[hidden]') && !elegidas(form).length ? 'Elige al menos un material.' : '');
  const conError = (clave: Campo | 'material') => !(avisos.get(clave)?.hidden ?? true);

  /** Campos con error, en el orden del formulario (sin mostrar nada). */
  const errores = () => {
    const lista: [Campo | 'material', string][] = [];
    for (const c of campos) if (visible(c)) { const m = revisar(c); if (m) lista.push([c, m]); }
    const m = errorMaterial();
    if (m) lista.push(['material', m]);
    const orden = (k: Campo | 'material') => (k === 'material' ? casillas[0] : k);
    return lista.sort(([a], [b]) => (orden(a).compareDocumentPosition(orden(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  };

  const actualizar = () => {
    const conOtro = elegidas(form).some((o) => valor(o) === OTRO);
    if (otro) otro.hidden = !conOtro;
    if (campoOtro) campoOtro.required = conOtro;
    if (campoOtro && !conOtro) mostrar(campoOtro, '');
    /* El botón se ve bloqueado mientras falte algo (sigue recibiendo el clic para explicar qué falta). */
    const pendientes = errores();
    if (enviar) {
      if (pendientes.length) enviar.setAttribute('aria-disabled', 'true');
      else enviar.removeAttribute('aria-disabled');
    }
    if (!pendientes.length) resumen.hidden = true;
    alCambiar?.(mensajeCotizacion(form));
  };

  /* Mientras se escribe: solo se corrige un aviso que ya está a la vista. */
  form.addEventListener('input', (e) => {
    const c = e.target as Campo;
    if (avisos.has(c) && conError(c)) mostrar(c, revisar(c));
    actualizar();
  });
  form.addEventListener('change', (e) => {
    const c = e.target as Campo;
    if (c.name === 'material' && conError('material')) mostrar('material', errorMaterial());
    else if (avisos.has(c) && (conError(c) || c.value)) mostrar(c, revisar(c));
    actualizar();
  });
  /* Al salir de un campo con algo escrito, se revisa (los vacíos se avisan al enviar). */
  form.addEventListener('focusout', (e) => {
    const c = e.target as Campo;
    if (avisos.has(c) && c.value.trim()) mostrar(c, revisar(c));
  });
  actualizar();

  /**
   * Muestra los errores de los campos que están dentro de `zona` (todo el
   * formulario o un paso) y baja al primero. Devuelve true si no hay errores.
   */
  const revisarEn = (zona: Element) => {
    const enZona = (k: Campo | 'material') => (k === 'material' ? casillas.some((c) => zona.contains(c)) : zona.contains(k));
    const pendientes = errores().filter(([k]) => enZona(k));
    for (const clave of avisos.keys()) if (enZona(clave)) mostrar(clave, '');
    for (const [clave, mensaje] of pendientes) mostrar(clave, mensaje);
    if (pendientes.length) {
      /* Los materiales pueden estar dentro de un desplegable cerrado: se enfoca su botón. */
      const [primero] = pendientes[0];
      const destino = primero === 'material' ? (casillas[0].closest('details')?.querySelector('summary') ?? casillas[0]) : primero;
      destino.focus({ preventScroll: true });
      (destino.closest('label') ?? avisos.get(primero) ?? destino).scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
    }
    return pendientes.length === 0;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    actualizar();
    if (!revisarEn(form)) {
      const n = errores().length;
      resumen.textContent = n === 1 ? 'Revisa el campo marcado en rojo para enviar.' : `Revisa los ${n} campos marcados en rojo para enviar.`;
      resumen.hidden = false;
      return;
    }
    window.open(whatsappUrl(mensajeCotizacion(form)), '_blank', 'noopener');
  });

  return { actualizar, revisarEn };
}

/**
 * Ciudad de preferencia y sucursales sugeridas (contacto-formulario/CiudadSucursal.astro):
 * solo se ven las sucursales de la ciudad elegida. Con una sola sucursal
 * (Mexicali) queda elegida; si la elegida queda oculta, vuelve a "la más cerca".
 */
function enlazarSucursales(form: HTMLFormElement) {
  const ciudad = form.querySelector<HTMLSelectElement>('[data-fc-ciudad]');
  const bloque = form.querySelector<HTMLElement>('[data-fc-sucursales]');
  const titulo = form.querySelector<HTMLElement>('[data-fc-suc-titulo]');
  const rejilla = form.querySelector<HTMLElement>('[data-fc-rejilla]');
  const cerca = form.querySelector<HTMLElement>('[data-fc-cerca]');
  if (!ciudad || !bloque || !titulo || !rejilla || !cerca) return;
  const opciones = [...rejilla.querySelectorAll<HTMLElement>('[data-ciudad]')];
  const radio = (op: HTMLElement) => op.querySelector<HTMLInputElement>('input')!;
  /* Marca una opción y avisa del cambio (actualiza la vista previa del mensaje). */
  const elegir = (op: HTMLElement) => {
    if (radio(op).checked) return;
    radio(op).checked = true;
    radio(op).dispatchEvent(new Event('change', { bubbles: true }));
  };
  const pintar = () => {
    const c = ciudad.value;
    const suyas = opciones.filter((op) => op.dataset.ciudad === c);
    bloque.hidden = !c;
    titulo.textContent = `${suyas.length === 1 ? 'Sucursal sugerida' : 'Sucursales sugeridas'} en ${c}`;
    opciones.forEach((op) => (op.hidden = op.dataset.ciudad !== c));
    rejilla.style.setProperty('--cols', String(Math.min(Math.max(suyas.length, 1), 3)));
    cerca.hidden = suyas.length === 1;
    const marcada = [cerca, ...opciones].find((op) => radio(op).checked);
    if (suyas.length === 1) elegir(suyas[0]);
    else if (!marcada || marcada.hidden) elegir(cerca);
  };
  ciudad.addEventListener('change', pintar);
  pintar();
}

/* ---------- Validación ---------- */

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Largo máximo de cada campo (también evita mensajes de WhatsApp enormes). */
const LIMITES: Record<string, number> = { nombre: 80, empresa: 100, correo: 120, telefono: 20, material_otro: 120, medidas: 200, mensaje: 1000 };

const NOMBRE = /^\p{L}[\p{L}\p{M}\s.'’-]*$/u;
const CORREO = /^[^\s@]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;

/** Erratas frecuentes de los correos más usados (lista cerrada: no marca dominios de empresa). */
const PROVEEDORES = ['gmail', 'hotmail', 'outlook', 'yahoo', 'icloud', 'live'];
const ERRATAS: Record<string, string> = {
  gmial: 'gmail', gmal: 'gmail', gamil: 'gmail', gnail: 'gmail', gmaill: 'gmail', gmali: 'gmail', gmai: 'gmail', gmil: 'gmail',
  hotmial: 'hotmail', hotmal: 'hotmail', hotmai: 'hotmail', hotamil: 'hotmail', hormail: 'hotmail', homail: 'hotmail', hotmaill: 'hotmail', hotmil: 'hotmail',
  outlok: 'outlook', outllok: 'outlook', otlook: 'outlook', outloo: 'outlook', outlookk: 'outlook',
  yaho: 'yahoo', yahooo: 'yahoo', yhoo: 'yahoo', yahho: 'yahoo',
  iclod: 'icloud', icoud: 'icloud', iclud: 'icloud', icluod: 'icloud',
};
const TERMINACIONES_MAL = new Set(['con', 'cm', 'om', 'co', 'comm', 'cpm', 'xom', 'vom', 'cim', 'coom']);

export function correoValido(correo: string): boolean {
  const usuario = correo.split('@')[0];
  return CORREO.test(correo) && !/^\.|\.\.|\.$/.test(usuario);
}

/** Si el dominio parece una errata de un proveedor común, el correo corregido ("ana@gmial.com" → "ana@gmail.com"). */
export function sugerenciaCorreo(correo: string): string | null {
  const [usuario, dominio = ''] = correo.trim().toLowerCase().split('@');
  const [nombre, ...resto] = dominio.split('.');
  const terminacion = resto.join('.');
  const proveedor = ERRATAS[nombre] ?? (PROVEEDORES.includes(nombre) ? nombre : null);
  if (!proveedor || !terminacion) return null;
  const buena = TERMINACIONES_MAL.has(terminacion) ? 'com' : terminacion;
  return proveedor === nombre && buena === terminacion ? null : `${usuario}@${proveedor}.${buena}`;
}

/**
 * Teléfono de 10 dígitos de México, con o sin lada de país (+52 o +52 1), o
 * de Estados Unidos con +1 (clientes del otro lado de la frontera). Se
 * aceptan espacios, guiones, puntos y paréntesis.
 */
export function telefonoValido(telefono: string): boolean {
  const t = telefono.trim();
  if (!/^\+?[\d\s().-]+$/.test(t)) return false;
  let d = t.replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('521')) d = d.slice(3);
  else if (d.length === 12 && d.startsWith('52')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  return d.length === 10 && !/^(\d)\1+$/.test(d);
}

/** Mensaje de error de un campo ('' si está bien). */
function revisar(c: Campo): string {
  const v = c.value.trim();
  switch (c.name) {
    case 'nombre':
      if (!v) return 'Escribe tu nombre.';
      if (!NOMBRE.test(v)) return 'Escribe tu nombre solo con letras.';
      return (v.match(/\p{L}/gu) ?? []).length < 2 ? 'Escribe tu nombre completo.' : '';
    case 'correo': {
      if (!v) return 'Escribe tu correo.';
      if (!correoValido(v)) return 'Revisa tu correo: debe quedar como nombre@correo.com.';
      const sugerencia = sugerenciaCorreo(v);
      return sugerencia ? `¿Quisiste decir ${sugerencia}?` : '';
    }
    case 'telefono':
      if (!v) return 'Escribe tu teléfono.';
      return telefonoValido(v) ? '' : 'Escribe un teléfono de 10 dígitos, por ejemplo 664 123 4567.';
    case 'material_otro':
      return c.required && !v ? 'Escribe qué otro material necesitas.' : '';
    case 'material':
      return c.required && !v ? 'Elige un material.' : '';
    default:
      if (c.required && !v) return 'Completa este campo.';
      return c.validity.valid ? '' : c.validationMessage;
  }
}

let avisosCreados = 0;

/**
 * Crea el aviso de error debajo de `despuesDe` y lo enlaza con los campos
 * (aria-describedby). Si queda dentro de la etiqueta del campo, se oculta al
 * lector para que no se sume al nombre del campo: lo lee como descripción.
 */
function crearAviso(despuesDe: Element, ...campos: HTMLElement[]): HTMLElement {
  const aviso = document.createElement('span');
  aviso.className = 'fc-error';
  aviso.id = `fc-error-${++avisosCreados}`;
  aviso.hidden = true;
  despuesDe.insertAdjacentElement('afterend', aviso);
  if (aviso.closest('label')) aviso.setAttribute('aria-hidden', 'true');
  for (const c of campos) c.setAttribute('aria-describedby', [c.getAttribute('aria-describedby'), aviso.id].filter(Boolean).join(' '));
  return aviso;
}

/** El contenedor más cercano que tiene todas las casillas (fuera de un desplegable, si lo hay). */
function contenedorComun(elementos: HTMLElement[]): HTMLElement {
  let c = elementos[0].parentElement!;
  while (!elementos.every((e) => c.contains(e)) && c.parentElement) c = c.parentElement;
  return c.closest('details') ?? c;
}

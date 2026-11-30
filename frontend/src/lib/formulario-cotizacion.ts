/**
 * Lógica compartida de los formularios de cotización (contacto-formulario/*).
 * No hay backend de correo: al enviar se abre WhatsApp con la solicitud.
 *
 * Campos (atributo name): nombre, correo, telefono, empresa (opcional),
 * material (casillas o <select>; puede ser varios), material_otro, medidas,
 * sucursal, mensaje. Cada opción de material puede llevar data-familia (la
 * categoría para respond.io) y data-texto (cómo se escribe en el mensaje).
 * Un elemento [data-fc-otro] se muestra solo si se eligió "Otro".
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
    texto('sucursal') && `Sucursal: ${texto('sucursal')}`,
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

  const actualizar = () => {
    const conOtro = elegidas(form).some((o) => valor(o) === OTRO);
    if (otro) otro.hidden = !conOtro;
    if (campoOtro) campoOtro.required = conOtro;
    /* Con casillas, al menos una (el aviso sale en la primera). */
    if (casillas.length) casillas[0].setCustomValidity(elegidas(form).length ? '' : 'Elige al menos un material.');
    alCambiar?.(mensajeCotizacion(form));
  };
  form.addEventListener('input', actualizar);
  form.addEventListener('change', actualizar);
  actualizar();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    actualizar();
    if (!form.reportValidity()) return;
    window.open(whatsappUrl(mensajeCotizacion(form)), '_blank', 'noopener');
  });

  return { actualizar };
}

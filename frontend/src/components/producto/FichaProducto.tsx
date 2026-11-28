/**
 * Página de producto del master nuevo: galería, selectores de medida, datos de la medida elegida,
 * cotización (WhatsApp y lista) y, debajo, la tabla con todas las medidas.
 * Se renderiza en el build con la primera medida (el HTML ya trae la tabla completa para buscadores)
 * y en el navegador lee ?clave= para abrir directo en una medida.
 */
import { useEffect, useMemo, useState } from 'react';
import Icon from '../ui/Icon';
import { buttonClasses } from '../ui/button-styles';
import { badgeClasses } from '../ui/badge-styles';
import { conCategoria } from '../../lib/seo';
import { kg, mensajeLista, pesoTotal, renglonItem, useListaCotizacion, type ItemLista } from '../../lib/lista-cotizacion';
import { esFotoCompleta } from '../../lib/foto-completa';
import { disponible, resolver, seleccionDe, textoMedida, type FichaGrupo, type VarianteFicha } from '../../lib/variantes';

interface Props {
  ficha: FichaGrupo;
  /** Número de WhatsApp en formato internacional (seo.json → site.whatsapp). */
  whatsapp: string;
  telefono: string;
  telefonoHref: string;
}

const MAX_CHIPS = 8;
const waUrl = (numero: string, mensaje: string) => `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
const foco = 'outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-green-700)]';

function Galeria({ variante, ficha }: { variante: VarianteFicha; ficha: FichaGrupo }) {
  const imagenes = variante.imagenes.length ? variante.imagenes : ficha.variantes.find((v) => v.imagenes.length)?.imagenes ?? [];
  const [actual, setActual] = useState(0);
  const [error, setError] = useState<Record<string, boolean>>({});
  /* Fotos completas (sin fondo blanco): llenan todo el cuadro en vez de ir con margen. */
  const [fotos, setFotos] = useState<Record<string, boolean>>({});
  const medir = (url: string, el: HTMLImageElement | null) => {
    if (!el?.complete || !el.naturalWidth) return;
    const foto = esFotoCompleta(el);
    setFotos((f) => (f[url] === foto ? f : { ...f, [url]: foto }));
  };
  useEffect(() => setActual(0), [variante.clave]);
  const img = imagenes[Math.min(actual, imagenes.length - 1)];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className={`media-steel flex aspect-[4/3] items-center justify-center overflow-hidden ${img && fotos[img.url] ? '' : 'p-6 sm:p-10'}`}>
        {img && !error[img.url] ? (
          <img
            key={img.url}
            src={img.url}
            crossOrigin="anonymous"
            alt={`${ficha.nombre}${ficha.ejes.length ? `, ${textoMedida(ficha, variante)}` : ''}`}
            width={img.ancho ?? 800}
            height={img.alto ?? 600}
            fetchPriority="high"
            decoding="async"
            ref={(el) => medir(img.url, el)}
            onLoad={(e) => medir(img.url, e.currentTarget)}
            onError={() => setError((e) => ({ ...e, [img.url]: true }))}
            className={fotos[img.url] ? 'size-full object-cover' : 'max-h-full w-full object-contain mix-blend-multiply'}
          />
        ) : (
          <span className="type-overline text-text-muted">Aceros Frontera</span>
        )}
      </div>
      {imagenes.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Fotos del producto">
          {imagenes.map((im, i) => (
            <li key={im.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ver foto ${i + 1} de ${imagenes.length}`}
                aria-current={i === actual ? 'true' : undefined}
                className={`chamfer media-steel grid size-18 place-items-center overflow-hidden [--chamfer:8px] ${fotos[im.url] ? '' : 'p-1.5'} ${foco} ${i === actual ? 'shadow-[inset_0_0_0_2px_var(--color-green-700)]' : 'opacity-80 hover:opacity-100'}`}
              >
                <img
                  src={im.url}
                  alt=""
                  width="72"
                  height="72"
                  loading="lazy"
                  decoding="async"
                  crossOrigin="anonymous"
                  ref={(el) => medir(im.url, el)}
                  onLoad={(e) => medir(im.url, e.currentTarget)}
                  className={`size-full ${fotos[im.url] ? 'object-cover' : 'object-contain mix-blend-multiply'}`}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Cantidad({ valor, cambiar, nombre }: { valor: number; cambiar: (n: number) => void; nombre: string }) {
  const boton = `grid size-11 shrink-0 place-items-center type-h4 bg-surface-control text-text-primary hover:bg-surface-control-hover ${foco}`;
  return (
    <div className="flex items-stretch" role="group" aria-label={`Cantidad de ${nombre}`}>
      <button type="button" className={boton} onClick={() => cambiar(valor - 1)} aria-label="Una menos" disabled={valor <= 1}>−</button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={9999}
        value={valor}
        onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) cambiar(n); }}
        className="w-14 min-w-0 [appearance:textfield] border-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none bg-surface-field text-center type-label text-text-primary"
        aria-label={`Cantidad de ${nombre}`}
      />
      <button type="button" className={boton} onClick={() => cambiar(valor + 1)} aria-label="Una más">+</button>
    </div>
  );
}

export default function FichaProducto({ ficha, whatsapp, telefono, telefonoHref }: Props) {
  const [variante, setVariante] = useState<VarianteFicha>(ficha.variantes[0]);
  const [piezas, setPiezas] = useState(1);
  const lista = useListaCotizacion();
  const seleccion = useMemo(() => seleccionDe(variante), [variante]);
  const varias = ficha.variantes.length > 1;

  /* ?clave=XXX abre la página en esa medida; al cambiar de medida se actualiza (para compartir el enlace). */
  useEffect(() => {
    const clave = new URLSearchParams(window.location.search).get('clave');
    const v = clave && ficha.variantes.find((x) => x.clave === clave);
    if (v) setVariante(v);
  }, [ficha]);
  useEffect(() => {
    if (!varias) return;
    const url = new URL(window.location.href);
    if (variante === ficha.variantes[0] && !url.searchParams.has('clave')) return;
    url.searchParams.set('clave', variante.clave);
    window.history.replaceState(null, '', url);
  }, [variante, ficha, varias]);

  const elegir = (ejeId: string, valor: string) => {
    const v = resolver(ficha, seleccion, ejeId, valor);
    if (v) setVariante(v);
  };

  const medida = [varias ? textoMedida(ficha, variante) : '', `clave ${variante.clave}`].filter(Boolean).join(', ');
  const item = (v: VarianteFicha): Omit<ItemLista, 'cantidad'> => ({
    id: v.clave,
    nombre: ficha.nombre,
    medida: [varias ? textoMedida(ficha, v) : '', `clave ${v.clave}`].filter(Boolean).join(', '),
    categoria: ficha.categoria,
    pesoKg: v.pesoKg,
    href: typeof window === 'undefined' ? undefined : `${window.location.pathname}?clave=${encodeURIComponent(v.clave)}`,
  });
  const enLista = lista.cantidad(variante.clave);
  const mensaje = conCategoria(
    `Hola, quiero cotizar: ${renglonItem({ ...item(variante), cantidad: enLista || piezas })}.`,
    ficha.categoria,
  );
  const totalPiezas = lista.items.reduce((t, i) => t + i.cantidad, 0);
  const pesoLista = pesoTotal(lista.items);

  return (
    <div className="flex flex-col gap-12">
      <article className="grid grid-cols-[minmax(0,1fr)] gap-8 bg-surface-primary p-4 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-12">
        <Galeria variante={variante} ficha={ficha} />

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            {ficha.categoria && <span className={badgeClasses('brand')}>{ficha.categoria}</span>}
            {ficha.marca && <span className={badgeClasses('neutral')}>{ficha.marca}</span>}
            {variante.sobrePedido && <span className={badgeClasses('warning')}>Sobre pedido</span>}
          </div>

          <h1 className="font-display text-4xl leading-tight font-bold text-text-primary sm:text-5xl">{ficha.nombre}</h1>
          {(ficha.descripcion || !varias) && (
            <p className="max-w-prose type-body-m text-text-secondary">{ficha.descripcion || variante.descripcion}</p>
          )}

          {ficha.fijos.length > 0 && (
            <dl className="flex flex-wrap gap-x-6 gap-y-2 type-body-s">
              {ficha.fijos.map(([etiqueta, valor]) => (
                <div key={etiqueta} className="flex gap-2">
                  <dt className="text-text-muted">{etiqueta}</dt>
                  <dd className="font-semibold text-text-primary">{valor}</dd>
                </div>
              ))}
            </dl>
          )}

          {ficha.ejes.map((eje) => (
            <fieldset key={eje.id} className="flex min-w-0 flex-col gap-2">
              <legend className="type-label uppercase text-text-primary">
                {eje.etiqueta}: <span className="normal-case text-text-secondary">{variante.valores[eje.id]}</span>
              </legend>
              {eje.valores.length <= MAX_CHIPS ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {eje.valores.map((valor) => {
                    const activo = variante.valores[eje.id] === valor;
                    const hay = disponible(ficha, seleccion, eje.id, valor);
                    return (
                      <button
                        key={valor}
                        type="button"
                        aria-pressed={activo}
                        onClick={() => elegir(eje.id, valor)}
                        title={hay ? undefined : 'Con otra combinación de medidas'}
                        className={`chamfer min-h-11 px-4 py-2 type-label [--chamfer:6px] ${foco} ${
                          activo
                            ? 'bg-green-700 text-text-on-brand'
                            : hay
                              ? 'bg-surface-control text-text-primary hover:bg-surface-control-hover'
                              : 'bg-surface-field text-text-muted line-through decoration-1 hover:text-text-secondary'
                        }`}
                      >
                        {valor}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  value={variante.valores[eje.id]}
                  onChange={(e) => elegir(eje.id, e.target.value)}
                  aria-label={eje.etiqueta}
                  className={`mt-2 min-h-11 w-full max-w-sm border border-border-default bg-surface-primary px-3 type-body-m text-text-primary ${foco}`}
                >
                  {eje.valores.map((valor) => (
                    <option key={valor} value={valor}>
                      {valor}{disponible(ficha, seleccion, eje.id, valor) ? '' : ' (otra combinación)'}
                    </option>
                  ))}
                </select>
              )}
            </fieldset>
          ))}

          <dl className="grid grid-cols-2 gap-px bg-border-default sm:grid-cols-3">
            {[
              ['Clave', variante.clave],
              ...(variante.pesoKg ? [['Peso por pieza', `${kg(variante.pesoKg)} kg`]] : []),
              ...(variante.unidadVenta ? [['Se vende por', variante.unidadVenta]] : []),
            ].map(([etiqueta, valor]) => (
              <div key={etiqueta} className="bg-surface-canvas px-4 py-3">
                <dt className="type-overline text-text-muted">{etiqueta}</dt>
                <dd className="mt-1 type-label text-text-primary">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            {enLista ? (
              <>
                <Cantidad valor={enLista} cambiar={(n) => lista.fijar(item(variante), Math.max(n, 1))} nombre={variante.clave} />
                <button type="button" onClick={() => lista.fijar(item(variante), 0)} className={`type-label text-text-secondary hover:text-text-primary hover:underline ${foco}`}>
                  Quitar de mi lista
                </button>
              </>
            ) : (
              <>
                <Cantidad valor={piezas} cambiar={(n) => setPiezas(Math.min(Math.max(n, 1), 9999))} nombre={variante.clave} />
                <button type="button" onClick={() => lista.fijar(item(variante), piezas)} className={buttonClasses({ variant: 'outline', size: 'md' })}>
                  Agregar a mi lista
                </button>
              </>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <a href={waUrl(whatsapp, mensaje)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: 'secondary', size: 'lg', fullWidth: true })}>
              <span>Cotizar por WhatsApp</span> <Icon name="whatsapp" />
            </a>
            <a href={`tel:${telefonoHref}`} className={buttonClasses({ variant: 'tertiary', size: 'lg', fullWidth: true })}>
              <span>Llamar al {telefono}</span> <Icon name="phone" />
            </a>
          </div>
          <p className="sr-only" aria-live="polite">Medida elegida: {medida}</p>
        </div>
      </article>

      {variante.ficha.length > 0 && (
        <section aria-labelledby="ficha-tecnica" className="min-w-0">
          <h2 id="ficha-tecnica" className="font-display text-4xl font-extrabold uppercase text-text-primary">Ficha técnica</h2>
          <dl className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-px bg-border-default sm:grid-cols-2 lg:grid-cols-3">
            {variante.ficha.map(([etiqueta, valor]) => (
              <div key={etiqueta} className="flex justify-between gap-4 bg-surface-primary px-4 py-3">
                <dt className="type-body-s text-text-muted">{etiqueta}</dt>
                <dd className="text-right type-label text-text-primary">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {varias && (
        <section aria-labelledby="tabla-medidas" className="min-w-0">
          <h2 id="tabla-medidas" className="font-display text-4xl font-extrabold uppercase text-text-primary">Tabla de medidas</h2>
          <p className="mt-2 type-body-s text-text-secondary">
            {ficha.variantes.length} medidas disponibles. Elige una fila para ver su ficha y cotizarla.
          </p>
          <div className="mt-6 overflow-x-auto bg-surface-primary">
            <table className="w-full min-w-max border-collapse type-body-s">
              <thead>
                <tr className="bg-neutral-950 text-left text-text-inverse">
                  {ficha.columnas.map((c, i) => (
                    <th key={c} scope="col" className={`px-4 py-3 type-label whitespace-nowrap ${i === 0 ? 'sticky left-0 z-10 bg-neutral-950' : ''}`}>{c}</th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right type-label"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {ficha.variantes.map((v) => {
                  const actual = v.clave === variante.clave;
                  const n = lista.cantidad(v.clave);
                  return (
                    <tr
                      key={v.clave}
                      aria-current={actual ? 'true' : undefined}
                      onClick={() => setVariante(v)}
                      className={`cursor-pointer border-b border-border-default ${actual ? 'bg-yellow-100' : 'hover:bg-surface-canvas'}`}
                    >
                      {v.celdas.map((celda, i) =>
                        i === 0 ? (
                          <th key={i} scope="row" className={`sticky left-0 z-10 px-4 py-3 text-left font-semibold whitespace-nowrap ${actual ? 'bg-yellow-100' : 'bg-surface-primary'}`}>
                            <button type="button" onClick={(e) => { e.stopPropagation(); setVariante(v); }} className={`text-text-brand hover:underline ${foco}`} aria-label={`Ver medida ${v.clave}`}>
                              {celda}
                            </button>
                          </th>
                        ) : (
                          <td key={i} className="px-4 py-3 whitespace-nowrap text-text-primary">{celda}</td>
                        ),
                      )}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); lista.fijar(item(v), n ? 0 : 1); }}
                          className={`type-label hover:underline ${n ? 'text-text-brand' : 'text-text-secondary'} ${foco}`}
                        >
                          {n ? `En tu lista (${n})` : 'Agregar a lista'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {lista.items.length > 0 && (
        <div className="sticky bottom-4 z-20 mr-18 flex items-center justify-between gap-3 bg-neutral-950 px-4 py-3 text-text-inverse shadow-lg sm:px-5 sm:py-4 lg:mr-0" role="region" aria-label="Tu lista de cotización">
          <p className="shrink-0 whitespace-nowrap type-body-s">
            <strong className="type-label text-text-accent">{totalPiezas} {totalPiezas === 1 ? 'pieza' : 'piezas'}</strong>
            <span className="hidden sm:inline"> en tu lista{pesoLista !== null ? `, aprox. ${kg(pesoLista)} kg` : ''}</span>
          </p>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => lista.vaciar()} aria-label="Vaciar la lista" className="grid size-10 place-items-center type-label text-text-inverse-muted hover:text-text-inverse sm:size-auto sm:px-3 sm:py-2">
              <Icon name="x" className="size-4 sm:hidden" /><span className="hidden sm:inline">Vaciar</span>
            </button>
            <a href={waUrl(whatsapp, mensajeLista(lista.items))} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: 'secondary', size: 'md', className: 'px-4! sm:px-6!' })}>
              <span>Cotizar<span className="hidden sm:inline"> mi lista</span></span> <Icon name="whatsapp" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

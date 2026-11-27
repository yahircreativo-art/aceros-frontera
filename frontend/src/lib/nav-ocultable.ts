/**
 * Navbar que se esconde al bajar y vuelve al subir.
 * Actúa sobre el <header data-ocultable> de la página (Navbar A, B y E):
 * le pone .is-oculto al bajar (pasado el inicio de la página) y se lo quita en
 * cuanto subes un poco. No lo esconde si tiene un menú abierto
 * (aria-expanded="true" dentro, o html.menu-abierto) ni si el foco del
 * teclado está dentro; al entrar el foco, reaparece.
 * Los estilos están en global.css (header[data-ocultable]).
 */
export function navOcultable() {
  const header = document.querySelector<HTMLElement>('header[data-ocultable]');
  if (!header) return;

  /* Px que hay que recorrer en un sentido antes de esconder o mostrar
     (evita parpadeos con el scroll suave del touchpad). */
  const UMBRAL = 10;
  let ultimo = window.scrollY;
  let acumulado = 0;
  let pendiente = false;

  const ocupado = () =>
    document.documentElement.classList.contains('menu-abierto') ||
    header.matches(':focus-within') ||
    header.querySelector('[aria-expanded="true"]') !== null;

  const poner = (oculto: boolean) => header.classList.toggle('is-oculto', oculto && !ocupado());

  const revisar = () => {
    pendiente = false;
    const y = window.scrollY;
    const d = y - ultimo;
    ultimo = y;
    /* Arriba de todo (o rebote de iOS por encima de 0): siempre visible. */
    if (y <= header.offsetHeight + 40) { acumulado = 0; return poner(false); }
    /* Si cambia el sentido, el acumulado empieza de nuevo. */
    acumulado = Math.sign(d) === Math.sign(acumulado) ? acumulado + d : d;
    if (acumulado > UMBRAL) poner(true);
    else if (acumulado < -UMBRAL) poner(false);
  };

  window.addEventListener('scroll', () => {
    if (!pendiente) { pendiente = true; requestAnimationFrame(revisar); }
  }, { passive: true });
  header.addEventListener('focusin', () => poner(false));
}

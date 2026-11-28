/**
 * Distingue una foto completa (escena, ambiente) de un producto recortado sobre
 * fondo blanco o transparente. Revisa el borde de la imagen ya cargada: si casi
 * todo es blanco o transparente, es un recorte y se muestra sobre el fondo con
 * gradiente; si no, es una foto y debe llenar todo el cuadro.
 *
 * La imagen necesita crossOrigin="anonymous" (Supabase Storage responde con
 * Access-Control-Allow-Origin: *). Si el canvas no se puede leer, devuelve false
 * y la imagen se queda como recorte, que es como se veía antes.
 */
const LADO = 40;
const cache = new Map<string, boolean>();

export function esFotoCompleta(img: HTMLImageElement): boolean {
  const clave = img.currentSrc || img.src;
  const guardado = cache.get(clave);
  if (guardado !== undefined) return guardado;
  let resultado = false;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = LADO;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx && img.naturalWidth) {
      ctx.drawImage(img, 0, 0, LADO, LADO);
      const datos = ctx.getImageData(0, 0, LADO, LADO).data;
      let fondo = 0;
      let total = 0;
      for (let y = 0; y < LADO; y++) {
        for (let x = 0; x < LADO; x++) {
          // Solo las dos filas y columnas de la orilla.
          if (x > 1 && x < LADO - 2 && y > 1 && y < LADO - 2) continue;
          const i = (y * LADO + x) * 4;
          const [r, g, b, a] = [datos[i], datos[i + 1], datos[i + 2], datos[i + 3]];
          const claro = Math.min(r, g, b) > 228 && Math.max(r, g, b) - Math.min(r, g, b) < 20;
          if (a < 200 || claro) fondo++;
          total++;
        }
      }
      resultado = fondo / total < 0.6;
    }
  } catch {
    resultado = false;
  }
  cache.set(clave, resultado);
  return resultado;
}

export interface Producto {
  ID?: string | number | null;
  SKU?: string | number | null;
  Nombre?: string | null;
  Categoria?: string | null;
  Imagen?: string | null;
  DescripcionCorta?: string | null;
  Descripcion?: string | null;
  /* Solo con el master nuevo (CATALOGO_FUENTE=master): cada Producto es una página (grupo de medidas). */
  /** Identificador de la página (grupos_web.grupo_id); reemplaza al slug calculado. */
  Slug?: string | null;
  /** Cuántas medidas (SKUs) tiene la página. */
  NumVariantes?: number | null;
  Marca?: string | null;
  /** Propiedades reales para el filtro del catálogo (tipo, marca…), en lugar de leerlas del nombre. */
  Filtros?: Record<string, string> | null;
}

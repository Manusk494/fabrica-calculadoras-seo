import type { CodigoPais } from './countries';

/** Interruptor global: con `false` no se muestra ningún bloque de recomendaciones. */
export const afiliadosActivos = false;

export type CategoriaRecomendacion =
  | 'billetera-usd' | 'facturacion-contable' | 'plataforma-ecommerce' | 'pasarela-pago' | 'logistica' | 'marketing-ads';

export interface Recomendacion {
  id: string;
  categoria: CategoriaRecomendacion;
  pais: CodigoPais;
  titulo: string;
  texto: string;
  textoEnlace: string;
  url: string | null;
  activo: boolean;
}

export const categoriasPorSlug: Record<string, CategoriaRecomendacion[]> = {
  'uruguay-cobro-exterior-usd': ['facturacion-contable', 'billetera-usd'],
  'argentina-cobro-exterior-monotributo': ['billetera-usd', 'facturacion-contable'],
  'mexico-resico-exportacion-servicios': ['facturacion-contable', 'billetera-usd'],
  'freelance-comparador-comisiones-cobro-internacional': ['billetera-usd'],
  'freelance-tarifa-por-hora': ['facturacion-contable', 'billetera-usd'],
  'ecommerce-precio-de-venta-margen': ['plataforma-ecommerce', 'pasarela-pago', 'facturacion-contable'],
  'ecommerce-roas-minimo-punto-equilibrio': ['marketing-ads'],
  'ecommerce-tienda-propia-vs-marketplace': ['plataforma-ecommerce', 'logistica'],
  'ecommerce-cuanto-cobrar-para-recibir-neto': ['pasarela-pago'],
  'ecommerce-envio-gratis-ticket-minimo': ['logistica', 'plataforma-ecommerce'],
};

const textos: Record<CategoriaRecomendacion, Pick<Recomendacion, 'titulo' | 'texto' | 'textoEnlace'>> = {
  'billetera-usd': {
    titulo: 'Cuenta o billetera en dólares',
    texto: 'Espacio reservado para un servicio de cobro en moneda extranjera.',
    textoEnlace: 'Ver opción',
  },
  'facturacion-contable': {
    titulo: 'Facturación y contabilidad',
    texto: 'Espacio reservado para una herramienta de facturación o gestión contable.',
    textoEnlace: 'Ver opción',
  },
  'plataforma-ecommerce': {
    titulo: 'Plataforma de tienda online',
    texto: 'Espacio reservado para una plataforma de comercio electrónico.',
    textoEnlace: 'Ver opción',
  },
  'pasarela-pago': {
    titulo: 'Pasarela de pago',
    texto: 'Espacio reservado para un servicio de cobros en línea.',
    textoEnlace: 'Ver opción',
  },
  logistica: {
    titulo: 'Envíos y logística',
    texto: 'Espacio reservado para un servicio de envíos.',
    textoEnlace: 'Ver opción',
  },
  'marketing-ads': {
    titulo: 'Publicidad y marketing',
    texto: 'Espacio reservado para una herramienta de publicidad digital.',
    textoEnlace: 'Ver opción',
  },
};

/** Marcadores de posición: sin marcas, sin enlaces y desactivados. */
export const recomendaciones: Recomendacion[] = (['UY', 'AR', 'MX', 'CO', 'ES'] as const).flatMap((pais) =>
  (Object.keys(textos) as CategoriaRecomendacion[]).map((categoria) => ({
    id: `${pais.toLowerCase()}-${categoria}`, categoria, pais, ...textos[categoria], url: null, activo: false,
  })),
);

export function obtenerRecomendaciones(
  slug: string,
  pais: CodigoPais,
  opciones?: { activos?: boolean; lista?: readonly Recomendacion[] },
): Recomendacion[] {
  if (!(opciones?.activos ?? afiliadosActivos)) return [];
  const categorias = categoriasPorSlug[slug] ?? [];
  return (opciones?.lista ?? recomendaciones).filter(
    (r) =>
      categorias.includes(r.categoria) && r.pais === pais && r.activo === true &&
      typeof r.url === 'string' && r.url.startsWith('https://'),
  );
}

export const paises = {
  UY: { nombre: 'Uruguay', hreflang: 'es-UY', moneda: 'UYU' },
  AR: { nombre: 'Argentina', hreflang: 'es-AR', moneda: 'ARS' },
  MX: { nombre: 'México', hreflang: 'es-MX', moneda: 'MXN' },
  ES: { nombre: 'España', hreflang: 'es-ES', moneda: 'EUR' },
  CO: { nombre: 'Colombia', hreflang: 'es-CO', moneda: 'COP' },
  CL: { nombre: 'Chile', hreflang: 'es-CL', moneda: 'CLP' },
} as const;
export type CodigoPais = keyof typeof paises;
export const categorias = ['Salarios e Impuestos', 'Ahorro e Inversión', 'Freelance y Exterior', 'E-commerce y Tiendas Online'] as const;
export type Categoria = (typeof categorias)[number];

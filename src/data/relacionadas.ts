import { calculadoras, type Calculadora } from './calculators';

export function calculadorasRelacionadas(calc: Calculadora, todas: Calculadora[] = calculadoras): Calculadora[] {
  // Recorre el catálogo desde la calculadora siguiente para repartir los enlaces internos.
  const indice = todas.findIndex((c) => c.slug === calc.slug);
  const ordenadas = indice < 0 ? todas : [...todas.slice(indice + 1), ...todas.slice(0, indice)];
  const otras = ordenadas.filter((c) => c.slug !== calc.slug);
  const priorizarCategoria = (lista: Calculadora[]) => [
    ...lista.filter((c) => c.categoria === calc.categoria),
    ...lista.filter((c) => c.categoria !== calc.categoria),
  ];

  if (calc.categoria === 'Freelance y Exterior') {
    const vertical = otras.filter((c) => c.categoria === calc.categoria);
    const delPais = otras.filter((c) => c.categoria !== calc.categoria && c.pais === calc.pais);
    return [...vertical, ...delPais].slice(0, 6);
  }

  if (calc.categoria === 'E-commerce y Tiendas Online') {
    const vertical = otras.filter((c) => c.categoria === calc.categoria);
    const resto = otras.filter((c) => c.categoria !== calc.categoria);
    const iva = resto.filter((c) => c.slug.endsWith('-iva'));
    const delPais = resto.filter((c) => !c.slug.endsWith('-iva') && c.pais === calc.pais);
    return [...vertical, ...iva, ...delPais].slice(0, 6);
  }

  const mismoPais = priorizarCategoria(otras.filter((c) => c.pais === calc.pais));
  if (mismoPais.length >= 3) return mismoPais.slice(0, 6);

  const otrosPaises = priorizarCategoria(otras.filter((c) => c.pais !== calc.pais));
  return [...mismoPais, ...otrosPaises.slice(0, 4 - mismoPais.length)];
}

import { describe, expect, it } from 'vitest';
import { calculadoras, type Calculadora } from '../src/data/calculators';
import { calculadorasRelacionadas } from '../src/data/relacionadas';

describe('calculadoras relacionadas', () => {
  it('enlaza calculadoras del mismo país o completa con otros países, sin enlazarse a sí misma', () => {
    // Las verticales con criterio propio se prueban más abajo.
    const propias = ['Freelance y Exterior', 'E-commerce y Tiendas Online'];
    for (const calc of calculadoras.filter((c) => !propias.includes(c.categoria))) {
      const resultado = calculadorasRelacionadas(calc);
      const mismas = calculadoras.filter((c) => c.pais === calc.pais && c.slug !== calc.slug);
      const slugs = resultado.map((c) => c.slug);
      expect(slugs).not.toContain(calc.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      if (mismas.length >= 3) {
        expect(resultado).toHaveLength(Math.min(6, mismas.length));
        expect(resultado.every((c) => c.pais === calc.pais)).toBe(true);
      } else {
        expect(resultado).toHaveLength(Math.min(4, calculadoras.length - 1));
        expect(slugs.slice(0, mismas.length).sort()).toEqual(mismas.map((c) => c.slug).sort());
      }
    }
  });

  it('limita a seis y prioriza la misma categoría', () => {
    const baseCalc = calculadoras[0]!;
    const crear = (slug: string, pais: Calculadora['pais'], categoria: Calculadora['categoria']): Calculadora =>
      ({ ...baseCalc, slug, pais, categoria });
    const actual = crear('actual', 'UY', 'Ahorro e Inversión');
    const lista = [
      actual,
      ...Array.from({ length: 7 }, (_, i) => crear(`uy-${i}`, 'UY', 'Salarios e Impuestos')),
      crear('uy-ahorro', 'UY', 'Ahorro e Inversión'),
      crear('ar-sueldo', 'AR', 'Salarios e Impuestos'),
      crear('ar-ahorro', 'AR', 'Ahorro e Inversión'),
    ];
    const muchas = calculadorasRelacionadas(actual, lista);
    expect(muchas).toHaveLength(6);
    expect(muchas[0]!.slug).toBe('uy-ahorro');
    expect(muchas.every((c) => c.pais === 'UY')).toBe(true);

    const pocas = calculadorasRelacionadas(actual, [actual, lista[1]!, ...lista.slice(-2)]);
    expect(pocas.map((c) => c.slug)).toEqual(['uy-0', 'ar-ahorro', 'ar-sueldo']);
    expect(calculadorasRelacionadas(actual, lista.filter((c) => c.slug === 'actual' || c.pais === 'AR')).map((c) => c.slug))
      .toEqual(['ar-ahorro', 'ar-sueldo']);
  });

  it('en «Freelance y Exterior» prioriza la vertical aunque sea de otro país y completa con el mismo país', () => {
    const baseCalc = calculadoras[0]!;
    const crear = (slug: string, pais: Calculadora['pais'], categoria: Calculadora['categoria']): Calculadora =>
      ({ ...baseCalc, slug, pais, categoria });
    const actual = crear('actual', 'UY', 'Freelance y Exterior');
    const lista = [
      actual,
      ...Array.from({ length: 5 }, (_, i) => crear(`uy-${i}`, 'UY', 'Salarios e Impuestos')),
      crear('ar-free', 'AR', 'Freelance y Exterior'),
      crear('mx-free', 'MX', 'Freelance y Exterior'),
      crear('ar-sueldo', 'AR', 'Salarios e Impuestos'),
    ];
    expect(calculadorasRelacionadas(actual, lista).map((c) => c.slug))
      .toEqual(['ar-free', 'mx-free', 'uy-0', 'uy-1', 'uy-2', 'uy-3']);
    expect(calculadorasRelacionadas(actual, [actual, lista[6]!, lista[8]!]).map((c) => c.slug)).toEqual(['ar-free']);
  });

  it('en «E-commerce y Tiendas Online» prioriza la vertical, luego IVA y luego el mismo país', () => {
    const baseCalc = calculadoras[0]!;
    const crear = (slug: string, pais: Calculadora['pais'], categoria: Calculadora['categoria']): Calculadora =>
      ({ ...baseCalc, slug, pais, categoria });
    const actual = crear('actual', 'UY', 'E-commerce y Tiendas Online');
    const lista = [
      actual,
      crear('uy-1', 'UY', 'Salarios e Impuestos'),
      crear('uy-2', 'UY', 'Ahorro e Inversión'),
      crear('ar-sueldo', 'AR', 'Salarios e Impuestos'),
      crear('ar-iva', 'AR', 'Salarios e Impuestos'),
      crear('mx-iva', 'MX', 'Salarios e Impuestos'),
      crear('tienda-a', 'UY', 'E-commerce y Tiendas Online'),
      crear('tienda-b', 'UY', 'E-commerce y Tiendas Online'),
      crear('uy-3', 'UY', 'Salarios e Impuestos'),
    ];
    expect(calculadorasRelacionadas(actual, lista).map((c) => c.slug))
      .toEqual(['tienda-a', 'tienda-b', 'ar-iva', 'mx-iva', 'uy-1', 'uy-2']);
  });

  it('en el catálogo real, cada calculadora de e-commerce enlaza las otras cuatro y dos de IVA', () => {
    const tienda = calculadoras.filter((c) => c.categoria === 'E-commerce y Tiendas Online');
    expect(tienda).toHaveLength(5);
    for (const calc of tienda) {
      const resultado = calculadorasRelacionadas(calc);
      expect(resultado).toHaveLength(6);
      expect(resultado.slice(0, 4).every((c) => c.categoria === calc.categoria && c.slug !== calc.slug)).toBe(true);
      expect(resultado.slice(4).every((c) => c.slug.endsWith('-iva'))).toBe(true);
    }
  });
});

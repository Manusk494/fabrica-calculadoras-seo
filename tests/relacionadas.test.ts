import { describe, expect, it } from 'vitest';
import { calculadoras, type Calculadora } from '../src/data/calculators';
import { calculadorasRelacionadas } from '../src/data/relacionadas';

describe('calculadoras relacionadas', () => {
  it('enlaza calculadoras del mismo país o completa con otros países, sin enlazarse a sí misma', () => {
    for (const calc of calculadoras) {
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
});

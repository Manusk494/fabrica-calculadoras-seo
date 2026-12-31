import { describe, expect, it } from 'vitest';
import { calcularTarifa, type EntradaTarifa } from '../../src/lib/calculators/freelance-tarifa-por-hora';
import { motores } from '../../src/lib/calculators/registry';
import { formatear } from '../../src/lib/format';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaTarifa = {
  netoMensual: 2000, gastos: 200, aportes: 300, impuesto: 20, horasMes: 100, mesesAnio: 11, cambioUsd: 1.1,
};
const calc = (extra: Partial<EntradaTarifa> = {}) => calcularTarifa({ ...base, ...extra });

describe('tarifa por hora freelance', () => {
  it('aplica la fórmula', () => {
    // 12 x (2.500 + 500) = 36.000; 36.000 / 1.100 = 32,7272...
    expect(calc()).toEqual({
      facturacionAnual: 36000, facturacionMensual: 3000, facturacionMesFacturable: 3272.73,
      tarifaHora: 32.73, tarifaDiaria: 261.82, horasAnuales: 1100, tarifaHoraUsd: 36, facturacionMensualUsd: 3300,
    });
  });

  it('sin impuesto y con todo en cero', () => {
    expect(calc({ impuesto: 0 }).facturacionAnual).toBe(30000);
    expect(calc({ netoMensual: 0, gastos: 0, aportes: 0 }).tarifaHora).toBe(0);
  });

  it('rechaza rangos inválidos', () => {
    for (const malo of [
      { netoMensual: -1 }, { impuesto: 100 }, { horasMes: 0 }, { mesesAnio: 13 }, { cambioUsd: 0 }, { gastos: NaN },
    ]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y dólares', () => {
    const r = motores['freelance-tarifa-por-hora']!({ ...base, moneda: 2 });
    expect(r.principal).toMatchObject({ valor: 32.73, moneda: 'UYU' });
    expect(r.filas[0]).toMatchObject({ valor: 36, moneda: 'USD' });
    expect(formatear(r.filas.at(-1)!, 'es-ES', 'EUR')).toBe('1100');
    expect(formatear(r.filas[0]!, 'es-ES', 'EUR')).toContain('US$');
  });
});

describe('vertical Freelance y Exterior en el catálogo', () => {
  const vertical = calculadoras.filter((c) => c.categoria === 'Freelance y Exterior');

  it('declara las 5 calculadoras al final, con los valores iniciales válidos para su motor', () => {
    expect(vertical).toHaveLength(5);
    expect(calculadoras.slice(-5)).toEqual(vertical);
    for (const calc of vertical) {
      const valores = Object.fromEntries(calc.campos.map((c) => [c.id, c.valor]));
      expect(motores[calc.slug]!(valores).principal.valor).toBeGreaterThan(0);
      expect(calc.fuentes.length).toBeGreaterThan(0);
      expect(calc.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });
});

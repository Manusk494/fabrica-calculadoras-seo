import { describe, expect, it } from 'vitest';
import { calcularResico, type EntradaResico } from '../../src/lib/calculators/mexico-resico-exportacion-servicios';
import { motores } from '../../src/lib/calculators/registry';

const base: EntradaResico = {
  montoUsd: 3000, tipoCambio: 18, comisionPorcentaje: 1, comisionFijaUsd: 0, gastos: 0, seguridadSocial: 0,
};
const calc = (extra: Partial<EntradaResico> = {}) => calcularResico({ ...base, ...extra });
const pesos = (montoUsd: number) => calc({ montoUsd, tipoCambio: 1 });

describe('México: RESICO con exportación de servicios', () => {
  it('calcula ISR, comisiones y neto', () => {
    // 54.000 x 1,5 % = 810; comisión 540
    expect(calc()).toMatchObject({ ingreso: 54000, tasa: 1.5, isr: 810, comisiones: 540, neto: 52650, netoUsd: 2925 });
    expect(calc({ gastos: 1000, seguridadSocial: 500 }).neto).toBe(51150);
  });

  it.each([
    [25_000, 1, 250], [25_000.01, 1.1, 275], [50_000, 1.1, 550], [50_000.01, 1.5, 750],
    [83_333.33, 1.5, 1250], [83_333.34, 2, 1666.67], [208_333.33, 2, 4166.67], [208_333.34, 2.5, 5208.33],
  ])('con %d cobrados aplica %d %% sobre todo el ingreso', (ingreso, tasa, isr) => {
    expect(pesos(ingreso)).toMatchObject({ tasa, isr });
  });

  it('avisa al superar los topes anuales', () => {
    expect(pesos(291_666)).toMatchObject({ excedeTope2026: false, excedeTope2027: false });
    expect(pesos(300_000)).toMatchObject({ excedeTope2026: true, excedeTope2027: false });
    expect(pesos(420_000)).toMatchObject({ excedeTope2026: true, excedeTope2027: true });
  });

  it('cero y rangos inválidos', () => {
    expect(calc({ montoUsd: 0 })).toMatchObject({ isr: 0, neto: 0 });
    for (const malo of [{ montoUsd: -1 }, { tipoCambio: 0 }, { gastos: -1 }, { comisionPorcentaje: NaN }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado muestra pesos, dólares y la alerta', () => {
    const correr = motores['mexico-resico-exportacion-servicios']!;
    expect(correr({ ...base }).filas[0]).toMatchObject({ valor: 2925, moneda: 'USD' });
    expect(correr({ ...base, montoUsd: 20000 }).nota).toContain('Alerta');
  });
});

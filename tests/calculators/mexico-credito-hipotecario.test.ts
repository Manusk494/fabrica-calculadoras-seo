import { describe, expect, it } from 'vitest';
import {
  calcularCreditoHipotecario,
  TASA_PROMEDIO_BANXICO,
  type EntradaCreditoHipotecario,
} from '../../src/lib/calculators/mexico-credito-hipotecario';

const base: EntradaCreditoHipotecario = { monto: 800000, anios: 15, tasaAnual: 11.09, comisionApertura: 0, segurosMensuales: 0 };

describe('crédito hipotecario México', () => {
  it('100,000 al 12 % a un año', () => {
    // i = 1 %; pago = 100000·0.01 / (1 − 1.01^−12) = 8,884.878868
    // Mes 1: interés 1,000; capital 7,884.88; saldo 92,115.12
    const r = calcularCreditoHipotecario({ ...base, monto: 100000, anios: 1, tasaAnual: 12 });
    expect(r.pago).toBe(8884.88);
    expect(r.tabla[0]).toEqual({ mes: 1, interes: 1000, capital: 7884.88, saldo: 92115.12 });
    expect(r.tabla[11]).toEqual({ mes: 12, interes: 87.97, capital: 8796.91, saldo: 0 });
    expect(r.totalIntereses).toBe(6618.55);
    expect(r.resumenAnual).toEqual([{ anio: 1, interes: 6618.55, capital: 100000, saldo: 0 }]);
  });

  it('caso de referencia: 800,000 a 15 años con la tasa promedio de Banxico', () => {
    const r = calcularCreditoHipotecario(base);
    expect(TASA_PROMEDIO_BANXICO.valor).toBe(11.09);
    expect(r.pago).toBe(9138.04);
    // Mes 1: 800000·0.1109/12 = 7,393.33; capital 9,138.04 − 7,393.33 = 1,744.70
    expect(r.tabla[0]).toEqual({ mes: 1, interes: 7393.33, capital: 1744.7, saldo: 798255.3 });
    expect(r.tabla).toHaveLength(180);
    expect(r.resumenAnual).toHaveLength(15);
    expect(r.resumenAnual[0]).toMatchObject({ interes: 87622.34, saldo: 777965.88 });
    expect(r.resumenAnual[14].saldo).toBe(0);
    expect(r.totalIntereses).toBe(844846.89);
    expect(r.totalPagado).toBe(1644846.89);
  });

  it('suma comisión por apertura y seguros', () => {
    // Sin interés: 12,000 / 12 = 1,000; comisión 1.5 % = 180; seguros 250·12 = 3,000
    const r = calcularCreditoHipotecario({ monto: 12000, anios: 1, tasaAnual: 0, comisionApertura: 1.5, segurosMensuales: 250 });
    expect(r.pago).toBe(1000);
    expect(r.pagoConSeguros).toBe(1250);
    expect(r.totalIntereses).toBe(0);
    expect(r.comision).toBe(180);
    expect(r.totalSeguros).toBe(3000);
    expect(r.totalPagado).toBe(15180);
    expect(r.tabla[11].saldo).toBe(0);
  });

  it('plazo máximo de 30 años: el saldo termina en cero', () => {
    const r = calcularCreditoHipotecario({ ...base, anios: 30 });
    expect(r.tabla).toHaveLength(360);
    expect(r.tabla[359].saldo).toBe(0);
  });

  it.each<[string, Partial<EntradaCreditoHipotecario>]>([
    ['monto inferior al mínimo', { monto: 999 }],
    ['monto no numérico', { monto: NaN }],
    ['plazo cero', { anios: 0 }],
    ['plazo decimal', { anios: 2.5 }],
    ['plazo mayor a 30 años', { anios: 31 }],
    ['tasa negativa', { tasaAnual: -1 }],
    ['comisión negativa', { comisionApertura: -1 }],
    ['seguros negativos', { segurosMensuales: -1 }],
  ])('rechaza %s', (_, cambio) => {
    expect(() => calcularCreditoHipotecario({ ...base, ...cambio })).toThrow(RangeError);
  });
});

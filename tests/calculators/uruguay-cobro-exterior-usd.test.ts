import { describe, expect, it } from 'vitest';
import { calcularCobroUruguay, type EntradaCobroUruguay } from '../../src/lib/calculators/uruguay-cobro-exterior-usd';
import { motores } from '../../src/lib/calculators/registry';

const base: EntradaCobroUruguay = {
  montoUsd: 3000, tipoCambio: 41.34, comisionPorcentaje: 1, comisionFijaUsd: 0,
  regimen: 'irpf', tasaIrae: 12, aportes: 8000, gastos: 0,
};
const calc = (extra: Partial<EntradaCobroUruguay> = {}) => calcularCobroUruguay({ ...base, ...extra });
/** Con tipo de cambio 1 y sin costos, el monto es la facturación en pesos. */
const pesos = (montoUsd: number) => calc({ montoUsd, tipoCambio: 1, comisionPorcentaje: 0, aportes: 0 });

describe('Uruguay: cobro del exterior en USD', () => {
  it('calcula IRPF con 30 % de gastos y deducciones al 8 %', () => {
    // 3.000 x 41,34 = 124.020; base 86.814
    // escala: 20.592 x 10 % + 18.174 x 15 % = 4.785,30; crédito 8.000 x 8 % = 640
    expect(calc()).toMatchObject({
      facturado: 124020, comisiones: 1240.2, baseImponible: 86814, tasaDeduccion: 0.08,
      impuesto: 4145.3, neto: 110634.5, netoUsd: 2676.21,
    });
  });

  it('usa 14 % hasta 15 BPC facturadas inclusive', () => {
    expect(pesos(102960).tasaDeduccion).toBe(0.14);
    expect(pesos(102960.01).tasaDeduccion).toBe(0.08);
  });

  it('respeta el mínimo no imponible y los tramos altos', () => {
    // 68.640 x 0,70 = 48.048 = 7 BPC
    expect(pesos(68640).impuesto).toBe(0);
    // base 700.000: 2.059,2 + 5.148 + 24.710,4 + 34.320 + 46.332 + (700.000 - 514.800) x 31 %
    expect(pesos(1_000_000).impuesto).toBe(169981.6);
    // base 1.400.000: ... + 85.113,6 (31 % hasta 789.360) + 610.640 x 36 %
    expect(pesos(2_000_000).impuesto).toBe(417513.6);
  });

  it('deduce hijos sin generar impuesto negativo', () => {
    // hijo: 11.440 x 8 % = 915,20
    expect(calc({ hijos: 1 }).impuesto).toBe(3230.1);
    expect(calc({ hijos: 1, porcentajeDeduccionHijos: 50 }).impuesto).toBe(3687.7);
    expect(calc({ hijos: 20 }).impuesto).toBe(0);
  });

  it('en IRAE aplica la tasa efectiva sobre lo facturado', () => {
    // 124.020 x 12 % = 14.882,40
    expect(calc({ regimen: 'irae' })).toMatchObject({ impuesto: 14882.4, baseImponible: 0, neto: 99897.4 });
  });

  it('cero y rangos inválidos', () => {
    expect(calc({ montoUsd: 0, aportes: 0 })).toMatchObject({ facturado: 0, impuesto: 0, neto: 0, cargaImpositiva: 0 });
    for (const malo of [{ montoUsd: -1 }, { tipoCambio: 0 }, { comisionPorcentaje: 101 }, { aportes: NaN }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
    expect(() => calc({ regimen: 'irae', tasaIrae: 26 })).toThrow(RangeError);
  });

  it('el motor registrado muestra pesos y dólares', () => {
    const r = motores['uruguay-cobro-exterior-usd']!({ ...base, regimen: 1, hijos: 0, porcentajeDeduccionHijos: 100 });
    expect(r.principal.valor).toBe(110634.5);
    expect(r.principal.moneda).toBeUndefined();
    expect(r.filas[0]).toMatchObject({ valor: 2676.21, moneda: 'USD' });
  });
});

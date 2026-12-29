import { describe, expect, it } from 'vitest';
import { calcularHipoteca, cuotaFrancesa, EURIBOR_12M, type EntradaHipoteca } from '../../src/lib/calculators/espana-hipoteca';

const base: EntradaHipoteca = { importe: 150000, anios: 25, tipoInteres: 1, tin: 3, euribor: 3.314, diferencial: 0.75 };

describe('hipoteca España (sistema francés)', () => {
  it('tipo fijo: 150.000 € al 3 % a 25 años', () => {
    // i = 0,25 %; n = 300; cuota = 150000·0,0025 / (1 − 1,0025^−300) = 711,3170
    expect(calcularHipoteca(base)).toEqual({
      tin: 3,
      meses: 300,
      cuota: 711.32,
      primerInteres: 375,
      primeraAmortizacion: 336.32,
      interesesPrimerAnio: 4444.04,
      pendienteTrasPrimerAnio: 145908.24,
      totalIntereses: 63395.09,
      totalPagado: 213395.09,
    });
  });

  it('tipo variable: suma euríbor y diferencial e ignora el TIN fijo', () => {
    const r = calcularHipoteca({ ...base, importe: 200000, anios: 30, tipoInteres: 2, tin: 99 });
    expect(EURIBOR_12M.valor).toBe(3.314);
    expect(r.tin).toBe(4.064);
    expect(r.cuota).toBe(962.22);
    expect(r.primerInteres).toBe(677.33);
    expect(r.totalIntereses).toBe(146400.88);
  });

  it('plazo de un año: se liquida todo el capital', () => {
    const r = calcularHipoteca({ ...base, importe: 100000, anios: 1, tin: 6 });
    expect(r.cuota).toBe(8606.64);
    expect(r.totalPagado).toBe(103279.72);
    expect(r.interesesPrimerAnio).toBe(r.totalIntereses);
    expect(r.pendienteTrasPrimerAnio).toBe(0);
  });

  it('interés cero: reparte el capital en partes iguales', () => {
    const r = calcularHipoteca({ ...base, importe: 12000, anios: 1, tin: 0 });
    expect(r.cuota).toBe(1000);
    expect(r.totalIntereses).toBe(0);
    expect(r.pendienteTrasPrimerAnio).toBe(0);
  });

  it('tipo variable negativo: el interés se queda en 0 (art. 21.4 Ley 5/2019)', () => {
    const r = calcularHipoteca({ ...base, importe: 120000, anios: 10, tipoInteres: 2, euribor: -0.5, diferencial: 0.25 });
    expect(r.tin).toBe(0);
    expect(r.cuota).toBe(1000);
  });

  it('un tipo casi nulo no pierde precisión', () => {
    expect(cuotaFrancesa(12000, 1e-9, 12)).toBeCloseTo(1000, 6);
  });

  it.each<[string, Partial<EntradaHipoteca>]>([
    ['importe inferior al mínimo', { importe: 999 }],
    ['importe no numérico', { importe: NaN }],
    ['plazo cero', { anios: 0 }],
    ['plazo decimal', { anios: 2.5 }],
    ['plazo excesivo', { anios: 51 }],
    ['TIN negativo', { tin: -1 }],
    ['diferencial negativo', { tipoInteres: 2, diferencial: -0.1 }],
    ['tipo de interés desconocido', { tipoInteres: 3 as never }],
  ])('rechaza %s', (_, cambio) => {
    expect(() => calcularHipoteca({ ...base, ...cambio })).toThrow(RangeError);
  });
});

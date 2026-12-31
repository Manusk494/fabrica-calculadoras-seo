import { describe, expect, it } from 'vitest';
import { calcularAlquiler } from '../../src/lib/calculators/argentina-alquiler-icl';
import { motores } from '../../src/lib/calculators/registry';

const calcular = (montoActual: number, indiceInicial: number, indiceFinal: number) =>
  calcularAlquiler({ montoActual, indiceInicial, indiceFinal });

describe('Argentina: actualización de alquiler por ICL e IPC', () => {
  it('ajuste anual por ICL (31/12/2025 a 31/12/2026)', () => {
    // 500.000 x 38,71 / 29,37 = 659.005,788...; 38,71 / 29,37 - 1 = 31,801 %
    expect(calcular(500000, 29.37, 38.71)).toEqual({
      montoActual: 500000, nuevoAlquiler: 659005.79, diferencia: 159005.79, variacion: 31.8,
    });
  });

  it('ajuste trimestral por ICL (30/09/2026 a 31/12/2026)', () => {
    // 300.000 x 38,71 / 36,52 = 317.990,142...; variación 5,997 %
    expect(calcular(300000, 36.52, 38.71)).toMatchObject({ nuevoAlquiler: 317990.14, variacion: 6 });
  });

  it('ajuste anual por IPC (noviembre 2025 a noviembre 2026)', () => {
    // 500.000 x 12.980,678 / 9.841,3581 = 659.496,27...; variación 31,899 %
    expect(calcular(500000, 9841.3581, 12980.678)).toMatchObject({
      nuevoAlquiler: 659496.27, diferencia: 159496.27, variacion: 31.9,
    });
  });

  it('sin variación, índice en baja y alquiler cero', () => {
    expect(calcular(250000, 38.71, 38.71)).toMatchObject({ nuevoAlquiler: 250000, diferencia: 0, variacion: 0 });
    expect(calcular(1000, 100, 95)).toMatchObject({ nuevoAlquiler: 950, diferencia: -50, variacion: -5 });
    expect(calcular(0, 29.37, 38.71)).toMatchObject({ nuevoAlquiler: 0, diferencia: 0 });
  });

  it('redondea a centavos sin redondear antes el coeficiente', () => {
    // 100 x 4 / 3 = 133,333...; 1.000.000 x 4 / 3 = 1.333.333,333...
    expect(calcular(100, 3, 4).nuevoAlquiler).toBe(133.33);
    expect(calcular(1000000, 3, 4).nuevoAlquiler).toBe(1333333.33);
  });

  it('rechaza valores no válidos', () => {
    expect(() => calcular(-1, 1, 2)).toThrow(RangeError);
    expect(() => calcular(Number.NaN, 1, 2)).toThrow(RangeError);
    expect(() => calcular(1000, 0, 2)).toThrow(RangeError);
    expect(() => calcular(1000, 1, 0)).toThrow(RangeError);
    expect(() => calcular(1000, -1, 2)).toThrow(RangeError);
    expect(() => calcular(1000, 1, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('el motor registrado usa solo los campos del índice elegido', () => {
    const valores = { montoActual: 500000, iclInicial: 29.37, iclFinal: 38.71, ipcInicial: 9841.3581, ipcFinal: 12980.678 };
    const correr = (indice: number) => motores['argentina-alquiler-icl']({ ...valores, indice }).principal.valor;
    expect(correr(1)).toBe(659005.79);
    expect(correr(2)).toBe(659496.27);
  });
});

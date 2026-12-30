import { describe, expect, it } from 'vitest';
import {
  calcularMonotributo, CATEGORIAS, PRECIO_UNITARIO_MAXIMO, type EntradaMonotributo,
} from '../../src/lib/calculators/argentina-monotributo';

const base: EntradaMonotributo = {
  actividad: 'servicios', condicion: 'general', ingresos: 20_000_000, superficie: 0, energia: 0, alquileres: 0,
};
const calc = (cambios: Partial<EntradaMonotributo> = {}) => calcularMonotributo({ ...base, ...cambios });

// Totales publicados por ARCA (desde 01/08/2026): [servicios, bienes]
const TOTALES: Record<string, [number, number]> = {
  A: [49_527.18, 49_527.18], B: [56_379.08, 56_379.08], C: [66_020.12, 64_530.58], D: [84_612.93, 82_564.81],
  E: [119_811.45, 108_267.51], F: [150_784.21, 129_930.65], G: [230_312.94, 158_815.05],
  H: [522_706.68, 317_895.01], I: [963_747.86, 474_992.78], J: [1_167_299.76, 580_793.69],
  K: [1_614_446.04, 702_103.24],
};

describe('Argentina: Monotributo', () => {
  it('servicios categoría C', () => {
    const r = calc();
    expect(r.categoria).toBe('C');
    expect(r.impuesto).toBe(18_246.86);
    expect(r.sipa).toBe(22_078.71);
    expect(r.obraSocial).toBe(25_694.55);
    expect(r.cuota).toBe(66_020.12);
    expect(r.cuotaAnual).toBe(792_241.44);
    expect(r.margenIngresos).toBe(4_670_494.31);
  });

  it('las cuotas de cada categoría coinciden con la tabla oficial', () => {
    for (const c of CATEGORIAS) {
      expect(calc({ ingresos: c.ingresos }).cuota).toBe(TOTALES[c.letra]![0]);
      expect(calc({ ingresos: c.ingresos, actividad: 'bienes' }).cuota).toBe(TOTALES[c.letra]![1]);
    }
  });

  it('el tope es inclusivo y un centavo más sube de categoría', () => {
    expect(calc({ ingresos: 12_009_410.45 }).categoria).toBe('A');
    expect(calc({ ingresos: 12_009_410.46 }).categoria).toBe('B');
    expect(calc({ ingresos: 0 }).categoria).toBe('A');
  });

  it('manda el parámetro que exige la categoría más alta', () => {
    const r = calc({ ingresos: 10_000_000, superficie: 100 });
    expect(r.categoria).toBe('E');
    expect(r.cuota).toBe(119_811.45);
    expect(r.determinadaPor).toEqual(['superficie']);
    expect(calc({ energia: 16_501 }).categoria).toBe('G');
    expect(calc({ alquileres: 6_000_000 }).categoria).toBe('H');
  });

  it('en localidades chicas no cuenta la superficie', () => {
    expect(calc({ superficie: 500, localidadChica: true }).categoria).toBe('C');
  });

  it('condición previsional y adherentes', () => {
    // A con relación de dependencia: solo impuesto integrado
    expect(calc({ ingresos: 1, condicion: 'otroRegimen', adherentes: 2 }).cuota).toBe(5_585.77);
    // D jubilado: 29.790,79 + 24.286,58
    expect(calc({ ingresos: 30_000_000, condicion: 'jubilado' }).cuota).toBe(54_077.37);
    // A con 2 adherentes: 49.527,18 + 2 × 25.694,55
    expect(calc({ ingresos: 1, adherentes: 2 }).cuota).toBe(100_916.28);
  });

  it('exclusión al superar los máximos', () => {
    expect(() => calc({ ingresos: 126_610_838.76 })).toThrow(/fuera del Monotributo.*ingresos/);
    expect(() => calc({ superficie: 201 })).toThrow(/superficie/);
    expect(() => calc({ energia: 20_001 })).toThrow(/energía/);
    expect(() => calc({ alquileres: 8_378_658.46 })).toThrow(/alquileres/);
    expect(() => calc({ actividad: 'bienes', precioUnitario: PRECIO_UNITARIO_MAXIMO + 0.01 })).toThrow(/precio unitario/);
  });

  it('el precio unitario no afecta a servicios', () => {
    expect(calc({ precioUnitario: 9_999_999 }).categoria).toBe('C');
    expect(calc({ actividad: 'bienes', precioUnitario: PRECIO_UNITARIO_MAXIMO }).categoria).toBe('C');
  });

  it('rechaza datos inválidos', () => {
    expect(() => calc({ ingresos: -1 })).toThrow(RangeError);
    expect(() => calc({ energia: Number.NaN })).toThrow(RangeError);
    expect(() => calc({ adherentes: 1.5 })).toThrow(RangeError);
  });
});

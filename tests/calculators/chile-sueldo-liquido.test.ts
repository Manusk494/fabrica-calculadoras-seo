import { describe, expect, it } from 'vitest';
import {
  TOPE_CESANTIA_CL, TOPE_PREVISIONAL_CL, calcularChile, impuestoSegundaCategoria,
} from '../../src/lib/calculators/chile-sueldo-liquido';

// Posiciones en AFPS.
const HABITAT = 2, MODELO = 3, PROVIDA = 5, UNO = 6;

describe('impuestoSegundaCategoria (diciembre 2026)', () => {
  it('exento hasta 13,5 UTM y sin salto al entrar al primer tramo', () => {
    expect(impuestoSegundaCategoria(0)).toBe(0);
    expect(impuestoSegundaCategoria(982827)).toBe(0);
    expect(impuestoSegundaCategoria(982828)).toBe(0); // 39.313,12 - 39.313,08 = 0,04
  });

  it('tramo máximo del 40 %', () => {
    // 30.000.000 × 0,4 - 2.826.173,64 = 9.173.826,36
    expect(impuestoSegundaCategoria(30_000_000)).toBe(9173826);
  });
});

describe('calcularChile', () => {
  it('convierte los topes con la UF del 31/12/2026', () => {
    expect(TOPE_PREVISIONAL_CL).toBe(3751065); // 90 × 41.678,50
    expect(TOPE_CESANTIA_CL).toBe(5634933); // 135,2 × 41.678,50
  });

  it('1.000.000 con Fonasa: queda exento', () => {
    const r = calcularChile({ sueldoImponible: 1_000_000, afp: UNO });
    expect(r).toMatchObject({
      pension: 100000, comision: 4600, salud: 70000, cesantia: 6000,
      baseTributable: 819400, impuesto: 0, liquido: 819400,
    });
  });

  it('2.000.000 con Fonasa: primer tramo', () => {
    // Base 1.622.600; 1.622.600 × 0,04 - 39.313,08 = 25.590,92
    const r = calcularChile({ sueldoImponible: 2_000_000, afp: HABITAT });
    expect(r.baseTributable).toBe(1622600);
    expect(r.impuesto).toBe(25591);
    expect(r.liquido).toBe(1597009);
  });

  it('10.000.000: aplica ambos topes imponibles', () => {
    // Base 9.274.118; × 0,35 - 1.697.742,64 = 1.548.198,66
    const r = calcularChile({ sueldoImponible: 10_000_000, afp: PROVIDA });
    expect(r).toMatchObject({
      pension: 375107, comision: 54390, salud: 262575, cesantia: 33810,
      baseTributable: 9274118, impuesto: 1548199, liquido: 7725919,
    });
  });

  it('Isapre bajo el tope: el adicional se rebaja de la base', () => {
    // Plan 5 UF = 208.393. Base 1.554.207; impuesto 22.855,20
    const r = calcularChile({ sueldoImponible: 2_000_000, afp: HABITAT, planIsapreUf: 5 });
    expect(r.salud).toBe(208393);
    expect(r.adicionalSalud).toBe(68393);
    expect(r.impuesto).toBe(22855);
    expect(r.liquido).toBe(1531352);
  });

  it('Isapre sobre el tope: solo rebaja el 7 % de 90 UF', () => {
    // Plan 8 UF = 333.428, rebajable 262.575. Base 3.316.562; impuesto 138.649,48
    const r = calcularChile({ sueldoImponible: 4_000_000, afp: MODELO, planIsapreUf: 8 });
    expect(r.salud).toBe(333428);
    expect(r.baseTributable).toBe(3316562);
    expect(r.impuesto).toBe(138649);
    expect(r.liquido).toBe(3107060);
  });

  it('plan de Isapre menor que el 7 %: se descuenta el 7 %', () => {
    const r = calcularChile({ sueldoImponible: 2_000_000, afp: HABITAT, planIsapreUf: 1 });
    expect(r.salud).toBe(140000);
    expect(r.adicionalSalud).toBe(0);
  });

  it('sin cesantía y con haberes no imponibles', () => {
    const r = calcularChile({
      sueldoImponible: 1_000_000, noImponible: 100_000, afp: UNO, cotizaCesantia: false,
    });
    expect(r.cesantia).toBe(0);
    expect(r.baseTributable).toBe(825400);
    expect(r.liquido).toBe(925400);
  });

  it('rechaza entradas inválidas', () => {
    expect(() => calcularChile({ sueldoImponible: 0, afp: UNO })).toThrow(RangeError);
    expect(() => calcularChile({ sueldoImponible: NaN, afp: UNO })).toThrow(RangeError);
    expect(() => calcularChile({ sueldoImponible: 1e6, afp: 7 })).toThrow(RangeError);
    expect(() => calcularChile({ sueldoImponible: 1e6, afp: UNO, noImponible: -1 })).toThrow(RangeError);
  });
});

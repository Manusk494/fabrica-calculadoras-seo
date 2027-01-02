/** Mapa de motores: adapta los valores del formulario a cada motor y describe cómo mostrar el resultado. */
import { calcularUruguay } from './uruguay-salario-liquido-irpf';
import { calcularPlazoFijo } from './argentina-plazo-fijo-tea';
import { calcularMexico } from './mexico-salario-neto-isr';
import { calcularEspana } from './espana-sueldo-neto-irpf';
import { calcularArgentina } from './argentina-sueldo-neto';
import { calcularAguinaldoMexico } from './mexico-aguinaldo';
import { calcularAguinaldoUruguay } from './uruguay-aguinaldo';
import { calcularFiniquito, TIPOS_CESE, type TipoCese } from './espana-finiquito';
import { calcularColombia } from './colombia-salario-neto';
import { calcularChile } from './chile-sueldo-liquido';
import { calcularAguinaldoArgentina } from './argentina-aguinaldo-sac';
import { calcularFiniquitoMexico, TIPOS_BAJA } from './mexico-finiquito-liquidacion';
import { calcularDespidoArgentina } from './argentina-indemnizacion-despido';
import { calcularIndemnizacionDespido, CAUSAS_DESPIDO, type CausaDespido } from './espana-indemnizacion-despido';
import { calcularPrimaVacacional } from './mexico-prima-vacacional';
import { calcularVacacionesArgentina } from './argentina-vacaciones';
import { calcularLicenciaUruguay } from './uruguay-licencia-salario-vacacional';
import { calcularHipoteca, type TipoInteres } from './espana-hipoteca';
import { calcularIva } from './mexico-iva';
import { calcularIvaArgentina } from './argentina-iva';
import { calcularIvaEspana } from './espana-iva';
import { calcularIvaUruguay } from './uruguay-iva';
import { calcularHorasExtras } from './mexico-horas-extras';
import { calcularMonotributo, ACTIVIDADES, CONDICIONES } from './argentina-monotributo';
import { calcularDespidoUruguay } from './uruguay-despido-indemnizacion';
import { calcularAlquiler, INDICES_ALQUILER } from './argentina-alquiler-icl';
import { LIMITE_SUBSIDIO } from './mexico-salario-neto-isr';
import { calcularCobroUruguay, REGIMENES_UY } from './uruguay-cobro-exterior-usd';
import { calcularCobroArgentina } from './argentina-cobro-exterior-monotributo';
import { calcularResico } from './mexico-resico-exportacion-servicios';
import { compararCobros } from './freelance-comparador-comisiones-cobro-internacional';
import { calcularTarifa } from './freelance-tarifa-por-hora';
import { calcularPrecioVenta } from './ecommerce-precio-de-venta-margen';
import { calcularRoas } from './ecommerce-roas-minimo-punto-equilibrio';
import { compararCanales, type Canal } from './ecommerce-tienda-propia-vs-marketplace';
import { calcularCobroParaNeto } from './ecommerce-cuanto-cobrar-para-recibir-neto';
import { calcularEnvioGratis } from './ecommerce-envio-gratis-ticket-minimo';
import { calcularCetes } from './mexico-cetes-rendimiento';
import { calcularCuotaAutonomos } from './espana-cuota-autonomos';
import { calcularCreditoHipotecario } from './mexico-credito-hipotecario';
import { calcularDesempleo } from './espana-prestacion-desempleo';
import { calcularPagaExtra } from './espana-paga-extra';

export type Valores = Record<string, number | boolean>;
export type Formato = 'moneda' | 'porcentaje' | 'numero';
/** `moneda` (código ISO) reemplaza a la moneda del país en las filas de formato 'moneda'. */
export interface Fila { etiqueta: string; valor: number; formato: Formato; moneda?: string }
export interface Resultado { principal: Fila; filas: Fila[]; nota?: string }

const m = (etiqueta: string, valor: number): Fila => ({ etiqueta, valor, formato: 'moneda' });
const p = (etiqueta: string, valor: number): Fila => ({ etiqueta, valor, formato: 'porcentaje' });
const n = (v: Valores, k: string): number => Number(v[k]);
const usd = (etiqueta: string, valor: number): Fila => ({ ...m(etiqueta, valor), moneda: 'USD' });
const en = (moneda: string) => (etiqueta: string, valor: number): Fila => ({ ...m(etiqueta, valor), moneda });
/** Valores del selector «moneda de tus importes» en las calculadoras para varios países. */
export const MONEDAS_LOCALES = ['EUR', 'UYU', 'ARS', 'MXN', 'COP'] as const;
const monedaElegida = (v: Valores) => MONEDAS_LOCALES[n(v, 'moneda') - 1] ?? 'EUR';

/** Valores del selector de moneda en las calculadoras de e-commerce. */
export const MONEDAS_ECOMMERCE = ['UYU', 'ARS', 'MXN', 'COP', 'EUR', 'USD'] as const;
/** Con USD el tipo de cambio es siempre 1, sin importar el campo. */
const cambioEcommerce = (v: Valores) => {
  const moneda = MONEDAS_ECOMMERCE[n(v, 'moneda') - 1] ?? 'UYU';
  return { local: en(moneda), tipoCambio: moneda === 'USD' ? 1 : n(v, 'tipoCambio') };
};
const num = (etiqueta: string, valor: number): Fila => ({ etiqueta, valor, formato: 'numero' });
const nombreCanal: Record<Canal, string> = { marketplace: 'Marketplace', propia: 'Tienda propia' };

export const motores: Record<string, (v: Valores) => Resultado> = {
  'uruguay-salario-liquido-irpf': (v) => {
    const r = calcularUruguay({
      salarioNominal: n(v, 'salarioNominal'),
      hijos: n(v, 'hijos'),
      conyugeACargo: Boolean(v.conyugeACargo),
      porcentajeDeduccionHijos: n(v, 'porcentajeDeduccionHijos') as 50 | 100,
    });
    return {
      principal: m('Salario líquido mensual', r.liquido),
      filas: [
        m('Salario nominal', r.nominal),
        m('Aporte jubilatorio (15 %)', -r.jubilatorio),
        m(`FONASA (${(r.fonasaTasa * 100).toLocaleString('es-UY')} %)`, -r.fonasa),
        m('FRL (0,1 %)', -r.frl),
        m('IRPF', -r.irpf),
        m('Total de descuentos', r.totalDescuentos),
      ],
    };
  },
  'argentina-plazo-fijo-tea': (v) => {
    const r = calcularPlazoFijo({
      capital: n(v, 'capital'),
      tna: n(v, 'tna'),
      dias: n(v, 'dias'),
      renovar: Boolean(v.renovar),
      cantidadPlazos: v.renovar ? n(v, 'cantidadPlazos') : 1,
    });
    return {
      principal: m('Monto final', r.montoFinal),
      filas: [
        m('Capital inicial', r.capital),
        m('Interés ganado', r.interes),
        p(`Rendimiento efectivo en ${r.diasTotales} días`, r.rendimientoEfectivo),
        p('TEA (tasa efectiva anual)', r.tea),
        p('TEM (tasa efectiva mensual, 30 días)', r.tem),
      ],
    };
  },
  'mexico-salario-neto-isr': (v) => {
    const r = calcularMexico({ salarioBruto: n(v, 'salarioBruto') });
    return {
      principal: m('Salario neto mensual', r.neto),
      filas: [
        m('Salario bruto', r.bruto),
        m('ISR según tarifa', r.isrTarifa),
        m('Subsidio para el empleo aplicado', r.subsidio),
        m('ISR retenido', -r.isr),
        m('Cuota obrera IMSS (estimada)', -r.imss),
        p('Tasa efectiva de descuentos', r.tasaEfectiva),
      ],
      nota: r.esMinimo ? 'Con un ingreso de hasta un salario mínimo general no se retiene ISR ni cuota obrera.' : undefined,
    };
  },
  'espana-sueldo-neto-irpf': (v) => {
    const r = calcularEspana({
      brutoAnual: n(v, 'brutoAnual'),
      pagas: n(v, 'pagas') as 12 | 14,
      hijos: n(v, 'hijos'),
      hijosMenoresDeTres: n(v, 'hijosMenoresDeTres'),
      porcentajeMinimoHijos: n(v, 'porcentajeMinimoHijos') as 50 | 100,
    });
    return {
      principal: m(`Neto por paga (${r.pagas} pagas)`, r.netoPorPaga),
      filas: [
        m('Salario bruto anual', r.bruto),
        m('Seguridad Social del trabajador', -r.seguridadSocial),
        m('IRPF anual estimado', -r.irpf),
        p('Retención efectiva de IRPF', r.retencionEfectiva),
        m('Sueldo neto anual', r.netoAnual),
        m('Neto mensual promedio (anual / 12)', r.netoMensualPromedio),
      ],
    };
  },
  'argentina-sueldo-neto': (v) => {
    const r = calcularArgentina({
      sueldoBruto: n(v, 'sueldoBruto'),
      conyugeACargo: Boolean(v.conyugeACargo),
      hijos: n(v, 'hijos'),
      porcentajeDeduccionHijos: n(v, 'porcentajeDeduccionHijos') as 50 | 100,
    });
    return {
      principal: m('Sueldo neto mensual', r.neto),
      filas: [
        m('Sueldo bruto', r.bruto),
        m('Jubilación (11 %)', -r.jubilacion),
        m('INSSJP - PAMI (3 %)', -r.inssjp),
        m('Obra social (3 %)', -r.obraSocial),
        m('Impuesto a las Ganancias (estimado)', -r.ganancias),
        m('Total de descuentos', r.totalDescuentos),
        p('Descuentos sobre el bruto', r.tasaEfectiva),
      ],
    };
  },
  'mexico-aguinaldo': (v) => {
    const salarioMensual = n(v, 'salarioMensual');
    const r = calcularAguinaldoMexico({
      salarioMensual,
      diasAguinaldo: n(v, 'diasAguinaldo'),
      diasTrabajados: n(v, 'diasTrabajados'),
    });
    return {
      principal: m('Aguinaldo neto', r.neto),
      filas: [
        m('Aguinaldo bruto', r.bruto),
        m('Parte exenta de ISR', r.exento),
        m('Parte gravada', r.gravado),
        m('ISR retenido (estimado)', -r.isr),
        p('ISR sobre el aguinaldo bruto', r.tasaEfectiva),
      ],
      nota: r.isr > 0 && salarioMensual <= LIMITE_SUBSIDIO
        ? 'No se aplica el subsidio para el empleo al aguinaldo: con tu ingreso, la retención real puede ser menor.'
        : undefined,
    };
  },
  'uruguay-aguinaldo': (v) => {
    const r = calcularAguinaldoUruguay({
      totalSemestre: n(v, 'totalSemestre'),
      salarioMensual: n(v, 'salarioMensual'),
      hijos: n(v, 'hijos'),
      conyugeACargo: Boolean(v.conyugeACargo),
    });
    return {
      principal: m('Aguinaldo líquido (sin ajuste de IRPF)', r.liquido),
      filas: [
        m('Aguinaldo nominal', r.nominal),
        m('Aporte jubilatorio (15 %)', -r.jubilatorio),
        m(`FONASA (${(r.fonasaTasa * 100).toLocaleString('es-UY')} %)`, -r.fonasa),
        m('FRL (0,1 %)', -r.frl),
        m('Total de descuentos', r.totalDescuentos),
      ],
      nota: 'No incluye el IRPF del aguinaldo, que se liquida en el ajuste anual y puede reducir lo que cobrás en diciembre.',
    };
  },
  'espana-paga-extra': (v) => {
    const prorrateadas = n(v, 'prorrateadas') === 1;
    const r = calcularPagaExtra({
      brutoAnual: n(v, 'brutoAnual'),
      numeroExtras: n(v, 'numeroExtras'),
      prorrateadas,
      devengo: n(v, 'devengo') as 1 | 2,
      diasDevengados: n(v, 'diasDevengados'),
      jornada: n(v, 'jornada'),
    });
    return {
      principal: prorrateadas
        ? m('Mensualidad con pagas prorrateadas', r.mensualidadProrrateada)
        : m('Importe de cada paga extra', r.importePagaExtra),
      filas: [
        m('Mensualidad sin prorrateo', r.mensualidadSinProrrateo),
        m('Parte de pagas extra por mes', r.prorrataMensual),
        m('Mensualidad con prorrateo', r.mensualidadProrrateada),
        m('Paga extra ya generada', r.extraAcumulada),
        m('SMI anual según tu jornada', r.smiAnual),
        m('Diferencia hasta el SMI', r.diferenciaHastaSmi),
      ],
      nota: r.diferenciaHastaSmi > 0
        ? 'Importes brutos. Tu salario queda por debajo del SMI 2027 para esa jornada; revisa tu caso.'
        : 'Importes brutos. Supone que cada paga extra equivale a una mensualidad; tu convenio puede fijar otra cuantía.',
    };
  },
  'espana-finiquito': (v) => {
    const r = calcularFiniquito({
      brutoAnual: n(v, 'brutoAnual'),
      pagas: n(v, 'pagas') as 12 | 14,
      tipoCese: n(v, 'tipoCese') as TipoCese,
      anios: n(v, 'anios'),
      meses: n(v, 'meses'),
      dias: n(v, 'dias'),
      mesesAntes2012: n(v, 'mesesAntes2012'),
      diasSalarioPendiente: n(v, 'diasSalarioPendiente'),
      devengoPagas: n(v, 'devengoPagas') as 1 | 2,
      diasPagaExtra1: n(v, 'diasPagaExtra1'),
      diasPagaExtra2: n(v, 'diasPagaExtra2'),
      diasVacacionesAnuales: n(v, 'diasVacacionesAnuales'),
      diasTrabajadosAnio: n(v, 'diasTrabajadosAnio'),
      diasVacacionesDisfrutados: n(v, 'diasVacacionesDisfrutados'),
    });
    const vac = r.vacacionesPendientes.toLocaleString('es-ES');
    const dias = r.diasIndemnizacion.toLocaleString('es-ES');
    return {
      principal: m('Total bruto a percibir', r.total),
      filas: [
        m('Salario pendiente', r.salarioPendiente),
        m('Pagas extra proporcionales', r.pagasExtra),
        m(`Vacaciones no disfrutadas (${vac} días)`, r.vacaciones),
        m('Subtotal finiquito', r.finiquito),
        m(`Indemnización (${dias} días de salario)`, r.indemnizacion),
        m('Indemnización exenta de IRPF', r.indemnizacionExenta),
      ],
      nota: n(v, 'tipoCese') === TIPOS_CESE.improcedente
        ? 'Importes brutos. La exención de IRPF exige que la improcedencia se reconozca en conciliación o por sentencia.'
        : 'Importes brutos, antes de IRPF y Seguridad Social.',
    };
  },
  'colombia-salario-neto': (v) => {
    const r = calcularColombia({
      salario: n(v, 'salario'),
      salarioIntegral: Boolean(v.salarioIntegral),
      dependientes: Boolean(v.dependientes),
      medicinaPrepagada: n(v, 'medicinaPrepagada'),
      interesesVivienda: n(v, 'interesesVivienda'),
    });
    return {
      principal: m('Salario neto mensual', r.neto),
      filas: [
        m('Salario mensual', r.salario),
        m('Auxilio de transporte', r.auxilio),
        m('Salud (4 %)', -r.salud),
        m('Pensión (4 %)', -r.pension),
        m(`Fondo de Solidaridad Pensional (${(r.fspTasa * 100).toLocaleString('es-CO')} %)`, -r.fsp),
        m('Base gravable de retención', r.base),
        m('Retención en la fuente', -r.retencion),
        m('Total de descuentos', r.totalDescuentos),
      ],
      nota: 'Estimación mensual con el procedimiento 1 y parámetros 2026, sin redondeos de nómina.',
    };
  },
  'chile-sueldo-liquido': (v) => {
    const r = calcularChile({
      sueldoImponible: n(v, 'sueldoImponible'),
      noImponible: n(v, 'noImponible'),
      afp: n(v, 'afp'),
      planIsapreUf: n(v, 'planIsapreUf'),
      cotizaCesantia: n(v, 'contrato') === 1,
    });
    return {
      principal: m('Sueldo líquido mensual', r.liquido),
      filas: [
        m('Sueldo imponible', r.imponible),
        m('Haberes no imponibles', r.noImponible),
        m('Cotización AFP (10 %)', -r.pension),
        m(`Comisión AFP ${r.afp} (${(r.comisionTasa * 100).toLocaleString('es-CL')} %)`, -r.comision),
        m('Salud', -r.salud),
        m('Seguro de cesantía', -r.cesantia),
        m('Base tributable', r.baseTributable),
        m('Impuesto de segunda categoría', -r.impuesto),
        m('Total de descuentos', r.totalDescuentos),
      ],
      nota: 'Estimación con parámetros de diciembre de 2026 (UF del 31/12 y tabla del SII de ese mes).',
    };
  },
  'argentina-aguinaldo-sac': (v) => {
    const r = calcularAguinaldoArgentina({
      mejorSueldo: n(v, 'mejorSueldo'),
      diasTrabajados: n(v, 'diasTrabajados'),
    });
    return {
      principal: m('Aguinaldo neto (antes de Ganancias)', r.neto),
      filas: [
        m('Aguinaldo bruto', r.bruto),
        m('Base de cálculo de aportes', r.baseAportes),
        m('Jubilación (11 %)', -r.jubilacion),
        m('INSSJP - PAMI (3 %)', -r.inssjp),
        m('Obra social (3 %)', -r.obraSocial),
        m('Total de descuentos', r.totalDescuentos),
      ],
      nota: 'No descuenta el Impuesto a las Ganancias: si te corresponde pagarlo, vas a cobrar menos.',
    };
  },
  'mexico-finiquito-liquidacion': (v) => {
    const r = calcularFiniquitoMexico({
      salarioMensual: n(v, 'salarioMensual'),
      tipoBaja: TIPOS_BAJA[n(v, 'tipoBaja') as keyof typeof TIPOS_BAJA],
      aniosCompletos: n(v, 'aniosCompletos'),
      diasDesdeAniversario: n(v, 'diasDesdeAniversario'),
      diasTrabajadosAnio: n(v, 'diasTrabajadosAnio'),
      diasSalarioPendiente: n(v, 'diasSalarioPendiente'),
      diasAguinaldo: n(v, 'diasAguinaldo'),
      porcentajePrimaVacacional: n(v, 'porcentajePrimaVacacional'),
      diasVacacionesPendientes: n(v, 'diasVacacionesPendientes'),
      diasVacacionesDisfrutados: n(v, 'diasVacacionesDisfrutados'),
      zonaFronteraNorte: Boolean(v.zonaFronteraNorte),
      incluirVeinteDias: Boolean(v.incluirVeinteDias),
    });
    return {
      principal: m('Total neto estimado', r.neto),
      filas: [
        m('Salario pendiente', r.salarioPendiente),
        m('Aguinaldo proporcional', r.aguinaldo),
        m('Vacaciones', r.vacaciones),
        m('Prima vacacional', r.primaVacacional),
        m('Subtotal finiquito', r.finiquito),
        m('Indemnización de 3 meses', r.tresMeses),
        m('20 días por año', r.veinteDias),
        m('Prima de antigüedad', r.primaAntiguedad),
        m('Subtotal liquidación', r.liquidacion),
        m('Total bruto', r.total),
        m('Parte exenta de ISR', r.exento),
        m('ISR estimado', -r.isr),
      ],
      nota: 'Estimación para bajas del 01/02/2026 al 31/12/2026. No incluye salarios vencidos ni el subsidio para el empleo.',
    };
  },
  'argentina-indemnizacion-despido': (v) => {
    const r = calcularDespidoArgentina({
      mejorRemuneracion: n(v, 'mejorRemuneracion'),
      sueldoActual: n(v, 'sueldoActual'),
      topeConvenio: n(v, 'topeConvenio'),
      anios: n(v, 'anios'),
      meses: n(v, 'meses'),
      dias: n(v, 'dias'),
      diaDespido: n(v, 'diaDespido'),
      mesDespido: n(v, 'mesDespido'),
      mesesPrueba: n(v, 'mesesPrueba') as 6 | 8 | 12,
      preavisoOtorgado: Boolean(v.preavisoOtorgado),
      incluirSac: Boolean(v.incluirSac),
    });
    return {
      principal: m('Total bruto estimado', r.total),
      filas: [
        m('Base de cálculo (art. 245)', r.base),
        m(`Indemnización por antigüedad (${r.periodos} sueldos)`, r.antiguedad),
        m(`Preaviso (${r.mesesPreaviso} meses)`, r.preaviso),
        m('Integración del mes de despido', r.integracion),
        m('Días trabajados del mes', r.diasTrabajados),
        m('Aguinaldo proporcional', r.sacProporcional),
        m(`Vacaciones proporcionales (${r.diasVacaciones.toLocaleString('es-AR')} días)`, r.vacaciones),
        m('Aguinaldo sobre preaviso, integración y vacaciones', r.sacSobreRubros),
      ],
      nota: r.enPrueba
        ? 'Estás dentro del período de prueba: no corresponde indemnización, preaviso ni integración.'
        : n(v, 'topeConvenio') === 0
          ? 'Importes brutos. No se aplicó el tope de convenio: si tu sueldo lo supera, la indemnización por antigüedad será menor.'
          : 'Importes brutos, antes de aportes y retenciones que correspondan.',
    };
  },
  'espana-indemnizacion-despido': (v) => {
    const causa = n(v, 'causa') as CausaDespido;
    const r = calcularIndemnizacionDespido({
      brutoAnual: n(v, 'brutoAnual'),
      causa,
      alta: { anio: n(v, 'anioAlta'), mes: n(v, 'mesAlta'), dia: n(v, 'diaAlta') },
      cese: { anio: n(v, 'anioCese'), mes: n(v, 'mesCese'), dia: n(v, 'diaCese') },
      diasPreavisoIncumplido: n(v, 'diasPreavisoIncumplido'),
    });
    const dias = r.diasIndemnizacion.toLocaleString('es-ES');
    return {
      principal: m('Total bruto estimado', r.total),
      filas: [
        m('Salario diario', r.salarioDiario),
        m(`Indemnización (${dias} días de salario${r.topeAplicado ? ', tope aplicado' : ''})`, r.indemnizacion),
        m('Parte exenta de IRPF', r.exenta),
        m('Parte sujeta a IRPF', r.sujetaIrpf),
        m('Preaviso no concedido (tributa)', r.preaviso),
      ],
      nota: causa === CAUSAS_DESPIDO.improcedente
        ? 'La exención de IRPF exige que la improcedencia se reconozca en conciliación o por resolución judicial. No incluye el finiquito.'
        : causa === CAUSAS_DESPIDO.objetivo
          ? 'Importe bruto. Si el despido se declara improcedente, la indemnización es mayor. No incluye el finiquito.'
          : 'Un despido disciplinario procedente no da derecho a indemnización, pero sí a finiquito.',
    };
  },
  'mexico-prima-vacacional': (v) => {
    const salarioMensual = n(v, 'salarioMensual');
    const r = calcularPrimaVacacional({
      salarioMensual,
      aniosServicio: n(v, 'aniosServicio'),
      porcentajePrima: n(v, 'porcentajePrima'),
    });
    return {
      principal: m('Prima vacacional neta', r.primaNeta),
      filas: [
        m('Salario diario', r.salarioDiario),
        m(`Pago de tus vacaciones (${r.dias} días)`, r.vacaciones),
        m('Prima vacacional bruta', r.prima),
        m('Parte exenta de ISR', r.exento),
        m('Parte gravada', r.gravado),
        m('ISR estimado de la prima', -r.isr),
      ],
      nota: r.isr > 0 && salarioMensual <= LIMITE_SUBSIDIO
        ? 'No se aplicó el subsidio para el empleo: tu retención real puede ser menor.'
        : 'El pago de las vacaciones es tu salario normal de esos días y tributa con tu nómina.',
    };
  },
  'argentina-vacaciones': (v) => {
    const r = calcularVacacionesArgentina({
      sueldoMensual: n(v, 'sueldoMensual'),
      diasSegunAntiguedad: n(v, 'diasSegunAntiguedad'),
      cumpleMinimo: Boolean(v.cumpleMinimo),
      diasTrabajados: n(v, 'diasTrabajados'),
    });
    return {
      principal: m('Pago de vacaciones (bruto)', r.pagoVacaciones),
      filas: [
        m(`Valor de cada día de vacaciones (${r.dias} días en total)`, r.valorDia),
        m('Sueldo normal por esos días', r.sueldoMismosDias),
        m('Plus vacacional (bruto)', r.plusVacacional),
      ],
      nota: 'Importes brutos: no descuentan aportes ni Impuesto a las Ganancias. El pago de vacaciones reemplaza al sueldo de esos días, no se suma a él.',
    };
  },
  'uruguay-licencia-salario-vacacional': (v) => {
    const r = calcularLicenciaUruguay({
      salarioNominal: n(v, 'salarioNominal'),
      aniosAntiguedad: n(v, 'aniosAntiguedad'),
      mesesTrabajados: n(v, 'mesesTrabajados'),
      diasATomar: n(v, 'diasATomar'),
      hijos: n(v, 'hijos'),
      porcentajeDeduccionHijos: n(v, 'porcentajeDeduccionHijos') as 50 | 100,
      conyugeACargo: Boolean(v.conyugeACargo),
    });
    const dias = r.dias.toLocaleString('es-UY');
    return {
      principal: m('Salario vacacional (antes de IRPF)', r.salarioVacacional),
      filas: [
        m('Jornal líquido de vacaciones', r.jornalLiquido),
        m(`Sueldo nominal de la licencia (${dias} días)`, r.pagoLicencia),
        p('Tasa de IRPF del salario vacacional', r.tasaIrpf),
        m('IRPF estimado del salario vacacional', -r.irpfVacacional),
        m('Salario vacacional después de IRPF', r.vacacionalDespuesIrpf),
      ],
      nota: `Te corresponden ${r.diasCorresponden.toLocaleString('es-UY')} días de licencia. El sueldo de esos días reemplaza al habitual y tiene los descuentos normales.`,
    };
  },
  'espana-hipoteca': (v) => {
    const r = calcularHipoteca({
      importe: n(v, 'importe'),
      anios: n(v, 'anios'),
      tipoInteres: n(v, 'tipoInteres') as TipoInteres,
      tin: n(v, 'tin'),
      euribor: n(v, 'euribor'),
      diferencial: n(v, 'diferencial'),
    });
    return {
      principal: m('Cuota mensual', r.cuota),
      filas: [
        m('Intereses de la primera cuota', r.primerInteres),
        m('Amortización de la primera cuota', r.primeraAmortizacion),
        m('Intereses del primer año', r.interesesPrimerAnio),
        m('Capital pendiente tras 12 cuotas', r.pendienteTrasPrimerAnio),
        m('Intereses totales', r.totalIntereses),
        m('Total a devolver', r.totalPagado),
      ],
      nota: `TIN aplicado: ${r.tin.toLocaleString('es-ES')} % durante ${r.meses} meses. No incluye seguros, comisiones ni gastos.`,
    };
  },
  'mexico-iva': (v) => {
    const incluyeIva = Boolean(v.incluyeIva);
    const r = calcularIva({ importe: n(v, 'importe'), tasa: n(v, 'tasa'), incluyeIva });
    const subtotal = m('Precio sin IVA', r.subtotal);
    const total = m('Total con IVA', r.total);
    return {
      principal: incluyeIva ? subtotal : total,
      filas: [incluyeIva ? total : subtotal, m(`IVA (${r.tasa} %)`, r.iva)],
      nota: r.tasa === 8
        ? 'La tasa de 8 % solo aplica si se cumplen los requisitos del estímulo fronterizo.'
        : undefined,
    };
  },
  'uruguay-iva': (v) => {
    const incluyeIva = Boolean(v.incluyeIva);
    const r = calcularIvaUruguay({ importe: n(v, 'importe'), tasa: n(v, 'tasa'), incluyeIva });
    const subtotal = m('Precio sin IVA', r.subtotal);
    const total = m('Total con IVA', r.total);
    return {
      principal: incluyeIva ? subtotal : total,
      filas: [incluyeIva ? total : subtotal, m(`IVA (${r.tasa} %)`, r.iva)],
    };
  },
  'argentina-iva': (v) => {
    const incluyeIva = Boolean(v.incluyeIva);
    const r = calcularIvaArgentina({ importe: n(v, 'importe'), tasa: n(v, 'tasa'), incluyeIva });
    const neto = m('Precio neto sin IVA', r.subtotal);
    const total = m('Precio final con IVA', r.total);
    return {
      principal: incluyeIva ? neto : total,
      filas: [incluyeIva ? total : neto, m(`IVA (${r.tasa.toLocaleString('es-AR')} %)`, r.iva)],
      nota: r.tasa === 21 ? undefined : 'Esta alícuota solo aplica a las operaciones que indica el art. 28 de la Ley de IVA.',
    };
  },
  'argentina-monotributo': (v) => {
    const clave = <T extends Record<string, number>>(mapa: T, k: string) =>
      Object.keys(mapa).find((c) => mapa[c] === n(v, k)) as keyof T;
    const r = calcularMonotributo({
      actividad: clave(ACTIVIDADES, 'actividad'),
      condicion: clave(CONDICIONES, 'condicion'),
      ingresos: n(v, 'ingresos'),
      superficie: n(v, 'superficie'),
      energia: n(v, 'energia'),
      alquileres: n(v, 'alquileres'),
      precioUnitario: n(v, 'precioUnitario'),
      localidadChica: Boolean(v.localidadChica),
      adherentes: n(v, 'adherentes'),
    });
    return {
      principal: m(`Categoría ${r.categoria}: cuota mensual`, r.cuota),
      filas: [
        m('Impuesto integrado', r.impuesto),
        m('Aporte jubilatorio (SIPA)', r.sipa),
        m('Obra social', r.obraSocial),
        m('Total en 12 meses con esta cuota', r.cuotaAnual),
        m(`Tope de ingresos de la categoría ${r.categoria}`, r.topeIngresos),
        m('Margen de ingresos antes del tope', r.margenIngresos),
      ],
      nota: `Categoría determinada por: ${r.determinadaPor.join(', ')}. Valores vigentes desde el 01/08/2026.`,
    };
  },
  'espana-iva': (v) => {
    const incluyeIva = Boolean(v.incluyeIva);
    const r = calcularIvaEspana({ importe: n(v, 'importe'), tipo: n(v, 'tipo'), incluyeIva });
    const base = m('Base imponible (sin IVA)', r.base);
    const total = m('Total con IVA', r.total);
    return {
      principal: incluyeIva ? base : total,
      filas: [incluyeIva ? total : base, m(`Cuota de IVA (${r.tipo} %)`, r.cuota)],
      nota: r.tipo === 21 ? undefined : 'Este tipo solo se aplica a las operaciones que indica el art. 91 de la Ley del IVA.',
    };
  },
  'mexico-horas-extras': (v) => {
    const r = calcularHorasExtras({
      salarioMensual: n(v, 'salarioMensual'),
      horasJornada: n(v, 'horasJornada'),
      horasExtra: n(v, 'horasExtra'),
      esSalarioMinimo: Boolean(v.esSalarioMinimo),
    });
    const horas = (h: number) => h.toLocaleString('es-MX');
    return {
      principal: m('Pago bruto por horas extra de la semana', r.total),
      filas: [
        m('Valor de la hora ordinaria', r.valorHora),
        m(`Horas dobles (${horas(r.horasDobles)})`, r.pagoDobles),
        m(`Horas triples (${horas(r.horasTriples)})`, r.pagoTriples),
        m('Parte exenta de ISR', r.exento),
        m('Parte gravada de ISR', r.gravado),
      ],
      nota: 'Importe bruto de una semana, adicional a tu sueldo. No calcula el ISR a retener sobre la parte gravada.',
    };
  },
  'uruguay-despido-indemnizacion': (v) => {
    const r = calcularDespidoUruguay({
      salarioNominal: n(v, 'salarioNominal'),
      anios: n(v, 'anios'),
      meses: n(v, 'meses'),
      dias: n(v, 'dias'),
      hijos: n(v, 'hijos'),
      porcentajeDeduccionHijos: n(v, 'porcentajeDeduccionHijos') as 50 | 100,
      conyugeACargo: Boolean(v.conyugeACargo),
      incluirSalarioVacacional: Boolean(v.incluirSalarioVacacional),
      notoriaMalaConducta: Boolean(v.notoriaMalaConducta),
    });
    return {
      principal: m('Indemnización por despido estimada', r.indemnizacion),
      filas: [
        m('Alícuota de aguinaldo', r.alicuotaAguinaldo),
        m('Alícuota de licencia', r.alicuotaLicencia),
        m('Alícuota de salario vacacional', r.alicuotaVacacional),
        m(`Mensualidad de cálculo (se pagan ${r.mensualidades})`, r.mensualidad),
      ],
      nota: r.mensualidades === 0 && v.notoriaMalaConducta
        ? 'El despido por notoria mala conducta, que debe probar el empleador, no genera indemnización.'
        : 'No incluye la liquidación por egreso (aguinaldo, licencia y salario vacacional pendientes). No vale para jornaleros ni para quien ya puede jubilarse.',
    };
  },
  'argentina-alquiler-icl': (v) => {
    const esIpc = n(v, 'indice') === INDICES_ALQUILER.ipc;
    const r = calcularAlquiler({
      montoActual: n(v, 'montoActual'),
      indiceInicial: n(v, esIpc ? 'ipcInicial' : 'iclInicial'),
      indiceFinal: n(v, esIpc ? 'ipcFinal' : 'iclFinal'),
    });
    return {
      principal: m(`Nuevo alquiler mensual por ${esIpc ? 'IPC' : 'ICL'}`, r.nuevoAlquiler),
      filas: [
        m('Alquiler actual', r.montoActual),
        m('Diferencia por mes', r.diferencia),
        p('Variación del índice', r.variacion),
      ],
      nota: 'Verificá en tu contrato el índice, la frecuencia y las fechas o meses a comparar.',
    };
  },
  'uruguay-cobro-exterior-usd': (v) => {
    const esIrae = n(v, 'regimen') === REGIMENES_UY.irae;
    const r = calcularCobroUruguay({
      montoUsd: n(v, 'montoUsd'),
      tipoCambio: n(v, 'tipoCambio'),
      comisionPorcentaje: n(v, 'comisionPorcentaje'),
      comisionFijaUsd: n(v, 'comisionFijaUsd'),
      regimen: esIrae ? 'irae' : 'irpf',
      tasaIrae: n(v, 'tasaIrae'),
      aportes: n(v, 'aportes'),
      gastos: n(v, 'gastos'),
      hijos: n(v, 'hijos'),
      porcentajeDeduccionHijos: n(v, 'porcentajeDeduccionHijos') as 50 | 100,
    });
    return {
      principal: m('Ingreso neto mensual estimado', r.neto),
      filas: [
        usd('Neto mensual en dólares', r.netoUsd),
        m('Facturado convertido a pesos', r.facturado),
        m('Comisiones de cobro', -r.comisiones),
        ...(esIrae ? [] : [m('Base imponible de IRPF (70 %)', r.baseImponible)]),
        m(esIrae ? 'IRAE (tasa efectiva)' : 'IRPF estimado', -r.impuesto),
        m('Aportes (BPS/FONASA o Caja)', -r.aportes),
        m('Otros gastos', -r.gastos),
        p('Impuesto y aportes sobre lo facturado', r.cargaImpositiva),
      ],
      nota: 'Estimación mensual con la BPC 2026 ($ 6.864); la BPC 2027 no estaba publicada al 31/12/2026. El IRPF de independientes se anticipa por bimestre.',
    };
  },
  'argentina-cobro-exterior-monotributo': (v) => {
    const condicion = (Object.keys(CONDICIONES) as (keyof typeof CONDICIONES)[])
      .find((k) => CONDICIONES[k] === n(v, 'condicion')) ?? 'general';
    const r = calcularCobroArgentina({
      montoUsd: n(v, 'montoUsd'),
      tipoCambio: n(v, 'tipoCambio'),
      comisionPorcentaje: n(v, 'comisionPorcentaje'),
      comisionFijaUsd: n(v, 'comisionFijaUsd'),
      iibb: n(v, 'iibb'),
      condicion,
    });
    return {
      principal: m('Ingreso neto mensual estimado', r.neto),
      filas: [
        usd('Neto mensual en dólares', r.netoUsd),
        m('Facturado convertido a pesos', r.facturado),
        m('Comisiones de cobro', -r.comisiones),
        m('Ingresos Brutos', -r.iibb),
        m(`Cuota de Monotributo (categoría ${r.categoria})`, -r.cuota),
        m('Ingreso bruto anual proyectado', r.ingresoAnual),
        m(`Tope anual de la categoría ${r.categoria}`, r.topeCategoria),
        m('Margen anual antes del tope', r.margenAnual),
      ],
      nota: 'Categoría estimada solo por ingresos, con valores vigentes desde el 01/08/2026. ARCA los actualiza para febrero y agosto.',
    };
  },
  'mexico-resico-exportacion-servicios': (v) => {
    const r = calcularResico({
      montoUsd: n(v, 'montoUsd'),
      tipoCambio: n(v, 'tipoCambio'),
      comisionPorcentaje: n(v, 'comisionPorcentaje'),
      comisionFijaUsd: n(v, 'comisionFijaUsd'),
      gastos: n(v, 'gastos'),
      seguridadSocial: n(v, 'seguridadSocial'),
    });
    return {
      principal: m('Ingreso neto mensual estimado', r.neto),
      filas: [
        usd('Neto mensual en dólares', r.netoUsd),
        m('Ingreso cobrado en pesos', r.ingreso),
        p('Tasa de ISR RESICO', r.tasa),
        m('ISR del mes', -r.isr),
        m('Comisiones de cobro', -r.comisiones),
        m('Gastos fijos', -r.gastos),
        m('Seguridad social voluntaria', -r.seguridadSocial),
        m('Ingreso anual proyectado', r.ingresoAnual),
      ],
      nota: r.excedeTope2027
        ? 'Alerta: tu ingreso anual proyectado supera el tope de RESICO de 2026 ($3,500,000) y el de 2027 ($5,000,000).'
        : r.excedeTope2026
          ? 'Alerta: tu ingreso anual proyectado supera el tope de RESICO de 2026 ($3,500,000), aunque no el de 2027 ($5,000,000).'
          : 'IVA de exportación a tasa 0 % solo si cumples los requisitos legales. No calcula retenciones ni la declaración anual.',
    };
  },
  'freelance-comparador-comisiones-cobro-internacional': (v) => {
    const moneda = monedaElegida(v);
    const local = en(moneda);
    const letras = ['A', 'B', 'C'];
    const r = compararCobros({
      montoUsd: n(v, 'montoUsd'),
      tipoCambio: n(v, 'tipoCambio'),
      impuestoBancario: v.aplicarImpuesto ? n(v, 'impuestoBancario') : 0,
      opciones: letras.map((l) => ({
        comisionPorcentaje: n(v, `porcentaje${l}`),
        comisionFijaUsd: n(v, `fija${l}`),
        margen: n(v, `margen${l}`),
      })),
    });
    const mejor = letras[r.mejor.indice]!;
    return {
      principal: usd(r.empate ? 'Empate en el mejor neto' : `Conviene la opción ${mejor}`, r.mejor.netoUsd),
      filas: [
        ...r.resultados.flatMap((o) => [
          usd(`Opción ${letras[o.indice]}: neto en USD`, o.netoUsd),
          local(`Opción ${letras[o.indice]}: neto en ${moneda}`, o.netoLocal),
        ]),
        usd('Ventaja sobre la segunda opción', r.diferenciaSegundaUsd),
        usd('Ventaja sobre la peor opción', r.diferenciaPeorUsd),
        local(`Ventaja sobre la peor opción en ${moneda}`, r.diferenciaPeorLocal),
      ],
      nota: 'El orden depende solo del resultado matemático con los valores que ingresaste. Verificá las tarifas vigentes antes de operar.',
    };
  },
  'freelance-tarifa-por-hora': (v) => {
    const local = en(monedaElegida(v));
    const r = calcularTarifa({
      netoMensual: n(v, 'netoMensual'),
      gastos: n(v, 'gastos'),
      aportes: n(v, 'aportes'),
      impuesto: n(v, 'impuesto'),
      horasMes: n(v, 'horasMes'),
      mesesAnio: n(v, 'mesesAnio'),
      cambioUsd: n(v, 'cambioUsd'),
    });
    return {
      principal: local('Tarifa mínima por hora', r.tarifaHora),
      filas: [
        usd('Tarifa por hora en dólares', r.tarifaHoraUsd),
        local('Tarifa diaria (8 horas)', r.tarifaDiaria),
        local('Facturación mensual promedio (anual / 12)', r.facturacionMensual),
        usd('Facturación mensual promedio en dólares', r.facturacionMensualUsd),
        local('Facturación por mes trabajado', r.facturacionMesFacturable),
        local('Facturación anual necesaria', r.facturacionAnual),
        { etiqueta: 'Horas facturables por año', valor: r.horasAnuales, formato: 'numero' },
      ],
      nota: 'Importes sin IVA. Revisá que el tipo de cambio corresponda a la moneda que elegiste.',
    };
  },
  'ecommerce-precio-de-venta-margen': (v) => {
    const { local, tipoCambio } = cambioEcommerce(v);
    const r = calcularPrecioVenta({
      costoProducto: n(v, 'costoProducto'), envio: n(v, 'envio'), empaque: n(v, 'empaque'), iva: n(v, 'iva'),
      comision: n(v, 'comision'), comisionFija: n(v, 'comisionFija'), margen: n(v, 'margen'), tipoCambio,
    });
    return {
      principal: local('Precio final sugerido (con IVA)', r.precio),
      filas: [
        usd('Precio final en dólares', r.precioUsd),
        local('Venta sin IVA', r.ventaSinIva),
        local('IVA', r.iva),
        local('Comisión total', r.comisionTotal),
        local('Costos totales por unidad', r.costosTotales),
        local('Ganancia neta por unidad', r.ganancia),
        usd('Ganancia neta por unidad en dólares', r.gananciaUsd),
        p('Margen neto sobre venta sin IVA', r.margenNeto),
        ...(r.markup === null ? [] : [p('Markup sobre costo', r.markup)]),
      ],
      nota: 'Cargá costos sin el IVA que puedas descontar. La comisión se calcula sobre el precio con IVA.',
    };
  },
  'ecommerce-roas-minimo-punto-equilibrio': (v) => {
    const { local, tipoCambio } = cambioEcommerce(v);
    const r = calcularRoas({
      precio: n(v, 'precio'), costoVariable: n(v, 'costoVariable'), iva: n(v, 'iva'), comision: n(v, 'comision'),
      comisionFija: n(v, 'comisionFija'), recargoAds: n(v, 'recargoAds'), cpa: n(v, 'cpa'),
      costosFijos: n(v, 'costosFijos'), tipoCambio,
    });
    const equilibrio = r.pedidosEquilibrio === null ? [] : [
      num('Pedidos para el punto de equilibrio', r.pedidosEquilibrio),
      local('Facturación de equilibrio (con IVA)', r.facturacionEquilibrio!),
      usd('Facturación de equilibrio en dólares', r.facturacionEquilibrioUsd!),
    ];
    return {
      principal: num('ROAS mínimo (ventas con IVA)', r.roasMinimo),
      filas: [
        num('ROAS mínimo sin IVA', r.roasMinimoSinIva),
        local('CPA máximo', r.cpaMaximo),
        usd('CPA máximo en dólares', r.cpaMaximoUsd),
        local('Margen de contribución por pedido', r.margenContribucion),
        usd('Margen de contribución en dólares', r.margenContribucionUsd),
        ...equilibrio,
      ],
      nota: r.pedidosEquilibrio === null
        ? 'Con ese CPA no se cubren los costos fijos a ningún volumen: cada pedido no deja excedente después de la publicidad.'
        : 'El punto de equilibrio usa el CPA previsto y cuenta pedidos mensuales enteros.',
    };
  },
  'ecommerce-tienda-propia-vs-marketplace': (v) => {
    const { local, tipoCambio } = cambioEcommerce(v);
    const canal = (s: 'Mkt' | 'Propia') => ({
      precio: n(v, `precio${s}`), comision: n(v, `comision${s}`), comisionFija: n(v, `comisionFija${s}`),
      envio: n(v, `envio${s}`), publicidad: s === 'Propia' ? n(v, 'publicidadPropia') : 0, costoFijo: n(v, `costoFijo${s}`),
    });
    const r = compararCanales({
      pedidos: n(v, 'pedidos'), costoProducto: n(v, 'costoProducto'), iva: n(v, 'iva'),
      marketplace: canal('Mkt'), propia: canal('Propia'), tipoCambio,
    });
    const nota = r.pedidosCruce !== null
      ? `Los dos canales se igualan en ${r.pedidosCruce.toLocaleString('es-UY')} pedidos al mes; por encima conviene ${nombreCanal[r.mejorSobreCruce!]}.`
      : r.domina
        ? `${nombreCanal[r.domina]} domina: gana con cualquier volumen de pedidos mayor que cero.`
        : 'Los dos canales dan el mismo resultado con cualquier volumen.';
    return {
      principal: local(r.mejor ? `Conviene: ${nombreCanal[r.mejor]} (ganancia mensual)` : 'Empate (ganancia mensual)', r.gananciaMejor),
      filas: [
        usd('Ganancia del canal más rentable en dólares', r.gananciaMejorUsd),
        local('Ganancia mensual en marketplace', r.gananciaMarketplace),
        usd('Ganancia en marketplace en dólares', r.gananciaMarketplaceUsd),
        local('Ganancia mensual en tienda propia', r.gananciaPropia),
        usd('Ganancia en tienda propia en dólares', r.gananciaPropiaUsd),
        local('Diferencia mensual', r.diferencia),
        local('Contribución por pedido en marketplace', r.contribucionMarketplace),
        local('Contribución por pedido en tienda propia', r.contribucionPropia),
        ...(r.pedidosCruce === null ? [] : [num('Volumen de cruce (pedidos al mes)', r.pedidosCruce)]),
      ],
      nota,
    };
  },
  'ecommerce-cuanto-cobrar-para-recibir-neto': (v) => {
    const { local, tipoCambio } = cambioEcommerce(v);
    const r = calcularCobroParaNeto({
      neto: n(v, 'neto'), comision: n(v, 'comision'), comisionFija: n(v, 'comisionFija'),
      impuestoComision: n(v, 'impuestoComision'), retencion: n(v, 'retencion'), tipoCambio,
    });
    return {
      principal: local('Importe a cobrar', r.cobrar),
      filas: [
        usd('Importe a cobrar en dólares', r.cobrarUsd),
        local('Neto recibido', r.netoRecibido),
        usd('Neto recibido en dólares', r.netoRecibidoUsd),
        local('Comisión de la pasarela', r.comision),
        local('Impuesto sobre la comisión', r.impuesto),
        local('Retención', r.retencion),
        local('Costo total descontado', r.costoTotal),
        p('Porcentaje efectivo descontado', r.porcentajeEfectivo),
      ],
      nota: 'El importe se redondea hacia arriba al centavo. La comisión fija debe estar en la moneda elegida.',
    };
  },
  'ecommerce-envio-gratis-ticket-minimo': (v) => {
    const { local, tipoCambio } = cambioEcommerce(v);
    const r = calcularEnvioGratis({
      ticket: n(v, 'ticket'), envioCliente: n(v, 'envioCliente'), costoEnvio: n(v, 'costoEnvio'),
      mercaderia: n(v, 'mercaderia'), iva: n(v, 'iva'), comision: n(v, 'comision'),
      comisionFija: n(v, 'comisionFija'), tipoCambio,
    });
    return {
      principal: local('Ticket mínimo para envío gratis', r.ticketMinimo),
      filas: [
        usd('Ticket mínimo en dólares', r.ticketMinimoUsd),
        local('Aumento necesario del ticket', r.aumentoTicket),
        p('Aumento del ticket', r.aumentoTicketPorcentaje),
        local('Alternativa sin mínimo: precio con envío incluido', r.precioAlternativo),
        p('Suba de precio de la alternativa', r.subaPrecioPorcentaje),
        local('Ganancia por pedido hoy (cobrando el envío)', r.gananciaAntes),
        local('Ganancia por pedido con envío gratis al mínimo', r.gananciaDespues),
        usd('Ganancia por pedido en dólares', r.gananciaDespuesUsd),
      ],
      nota: r.gananciaAntes < 0
        ? 'Atención: hoy cada pedido promedio ya deja pérdida; el mínimo solo mantiene ese mismo resultado.'
        : 'El ticket mínimo mantiene la ganancia por pedido que tenés hoy.',
    };
  },
  'mexico-cetes-rendimiento': (v) => {
    const r = calcularCetes({
      monto: n(v, 'monto'), tasa: n(v, 'tasa'), dias: n(v, 'dias'),
      reinvertir: Boolean(v.reinvertir),
      cantidadPlazos: v.reinvertir ? n(v, 'cantidadPlazos') : 1,
    });
    return {
      principal: m('Monto final neto', r.montoFinal),
      filas: [
        num('CETES comprados (primera inversión)', r.titulos),
        m('Precio por CETE', r.precio),
        m('Importe invertido (primera inversión)', r.invertido),
        m('Remanente sin invertir (primera inversión)', r.remanente),
        m(`Interés bruto en ${r.diasTotales} días`, r.interesBruto),
        m('Retención de ISR', -r.retencion),
        m('Ganancia neta', r.interesNeto),
        p('Rendimiento neto anualizado (365 días)', r.rendimientoNetoAnual),
      ],
      nota: 'Estimación con tasa constante. La retención de ISR es la de 2027 y no incluye el ajuste de la declaración anual.',
    };
  },
  'espana-cuota-autonomos': (v) => {
    const r = calcularCuotaAutonomos({ ingresos: n(v, 'ingresos'), gastos: n(v, 'gastos'), meses: n(v, 'meses') });
    return {
      principal: m('Cuota mensual mínima de tu tramo', r.cuotaMinima),
      filas: [
        m('Rendimiento neto mensual computable', r.rendimientoMensual),
        m('Base de cotización mínima', r.baseMinima),
        m('Base de cotización máxima', r.baseMaxima),
        m('Cuota mensual máxima de tu tramo', r.cuotaMaxima),
        m('Total en los meses de alta (cuota mínima)', r.totalPeriodo),
      ],
      nota: `Tramo ${r.tramo}, tipo del 31,60 %. La cuota es provisional y se regulariza con los datos de Hacienda. No incluye tarifa plana ni bonificaciones, y no sirve para societarios ni familiares colaboradores.`,
    };
  },
  'mexico-credito-hipotecario': (v) => {
    const r = calcularCreditoHipotecario({
      monto: n(v, 'monto'),
      anios: n(v, 'anios'),
      tasaAnual: n(v, 'tasaAnual'),
      comisionApertura: n(v, 'comisionApertura'),
      segurosMensuales: n(v, 'segurosMensuales'),
    });
    const [primero] = r.tabla;
    return {
      principal: m('Pago mensual con seguros y cargos', r.pagoConSeguros),
      filas: [
        m('Pago mensual de capital e intereses', r.pago),
        m('Intereses del primer pago', primero.interes),
        m('Abono a capital del primer pago', primero.capital),
        m('Intereses totales', r.totalIntereses),
        m('Comisión por apertura', r.comision),
        m('Seguros y cargos en todo el plazo', r.totalSeguros),
        m('Total a pagar', r.totalPagado),
        ...r.resumenAnual.map((a) => m(`Saldo al cierre del año ${a.anio}`, a.saldo)),
      ],
      nota: 'Estimación con tasa fija. No es el CAT ni incluye avalúo, notario o impuestos.',
    };
  },
  'espana-prestacion-desempleo': (v) => {
    const r = calcularDesempleo({
      baseReguladora: n(v, 'baseReguladora'),
      diasCotizados: n(v, 'diasCotizados'),
      hijos: n(v, 'hijos'),
      jornada: n(v, 'jornada'),
    });
    const hayDerecho = r.duracionDias > 0;
    return {
      principal: m('Paro mensual neto de cotización (primeros 180 días)', r.inicial.neto),
      filas: [
        num('Duración de la prestación (días)', r.duracionDias),
        ...(hayDerecho ? [
          m('Bruto mensual al 70 %', r.inicial.bruto),
          m('Cotización a la Seguridad Social al mes', -r.inicial.cotizacion),
        ] : []),
        ...(r.posterior.dias > 0 ? [
          m('Bruto mensual desde el día 181 (60 %)', r.posterior.bruto),
          m('Neto de cotización desde el día 181', r.posterior.neto),
        ] : []),
        m('Tope mínimo mensual que te corresponde', r.minimo),
        m('Tope máximo mensual que te corresponde', r.maximo),
        m('Total bruto de toda la prestación', r.totalBruto),
        m('Total neto de cotización', r.totalNeto),
      ],
      nota: hayDerecho
        ? 'Importes antes de la retención de IRPF, que depende de tu situación. Estimación orientativa: la resolución la emite el SEPE.'
        : 'Con menos de 360 días cotizados no hay prestación contributiva. Consulta en el SEPE si puedes pedir un subsidio.',
    };
  },
};

import type { Categoria, CodigoPais } from './countries';

export type Campo = { id: string; etiqueta: string; ayuda?: string } & (
  | { tipo: 'number'; valor: number; min: number; max?: number; paso?: number }
  | { tipo: 'checkbox'; valor: boolean }
  | { tipo: 'select'; valor: number; opciones: { valor: number; texto: string }[] }
);

export interface Calculadora {
  slug: string;
  pais: CodigoPais;
  /** Otros países para los que también sirve (se usa en el filtro del inicio). */
  paisesAdicionales?: CodigoPais[];
  categoria: Categoria;
  titulo: string;
  tituloSeo: string;
  descripcion: string;
  vigencia: string;
  campos: Campo[];
  secciones: { titulo: string; parrafos: string[] }[];
  fuentes: { nombre: string; url: string }[];
  faqs: { pregunta: string; respuesta: string }[];
}

const reparto = [{ valor: 100, texto: '100 %' }, { valor: 50, texto: '50 %' }];

const monedasEcommerce = [
  { valor: 1, texto: 'Peso uruguayo (UYU)' },
  { valor: 2, texto: 'Peso argentino (ARS)' },
  { valor: 3, texto: 'Peso mexicano (MXN)' },
  { valor: 4, texto: 'Peso colombiano (COP)' },
  { valor: 5, texto: 'Euro (EUR)' },
  { valor: 6, texto: 'Dólar estadounidense (USD)' },
];

export const calculadoras: Calculadora[] = [
  {
    slug: 'uruguay-salario-liquido-irpf',
    pais: 'UY',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de salario líquido e IRPF (Uruguay)',
    tituloSeo: 'Salario líquido e IRPF Uruguay 2026: calculadora',
    descripcion: 'Calculá tu sueldo líquido en Uruguay: aportes jubilatorios, FONASA, FRL e IRPF con la BPC 2026.',
    vigencia: '2026 (BPC $ 6.864)',
    campos: [
      { id: 'salarioNominal', etiqueta: 'Salario nominal mensual (UYU)', tipo: 'number', valor: 80000, min: 0, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos menores a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeDeduccionHijos', etiqueta: 'Deducción por hijos que te corresponde', tipo: 'select', valor: 100, opciones: reparto },
      { id: 'conyugeACargo', etiqueta: 'Tengo cónyuge o concubino a cargo (sin cobertura SNIS propia)', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: '¿Qué descuentos tiene un sueldo en Uruguay?',
        parrafos: [
          'Del salario nominal se descuentan el aporte jubilatorio (15 %, hasta un tope de $ 288.836 de sueldo en 2026), el Fondo de Reconversión Laboral (0,1 %), el aporte al FONASA y, si corresponde, el IRPF.',
          'FONASA depende del sueldo y de la familia: hasta 2,5 BPC ($ 17.160) es 3 %; por encima, 4,5 % sin hijos o 6 % con hijos. El cónyuge a cargo suma 2 puntos.',
        ],
      },
      {
        titulo: 'Cómo se calcula el IRPF',
        parrafos: [
          'La escala es progresiva en BPC: exento hasta 7 BPC ($ 48.048) y tasas de 10 % a 36 %. Si el nominal supera 10 BPC, se incrementa un 6 % antes de aplicar la escala.',
          'Las deducciones (aportes y 20 BPC anuales por hijo) se multiplican por 14 % si el nominal no supera 15 BPC, o por 8 % en caso contrario, y se restan del impuesto.',
          'El cálculo es mensual y no incluye aguinaldo, salario vacacional, Fondo de Solidaridad, hijos con discapacidad ni el ajuste anual.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BPS: Comunicado R 5/2026, valores de IRPF', url: 'https://www.bps.gub.uy/bps/file/23860/3/2026---comunicado-r-5---valores-escalas-irpf-2026.pdf' },
      { nombre: 'BPS: tasas FONASA', url: 'https://www.bps.gub.uy/10314/tasas-fonasa.html' },
      { nombre: 'DGI: IRPF para trabajadores dependientes', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-dependientes' },
      { nombre: 'IMPO: Decreto 148/007, art. 63', url: 'http://www.impo.com.uy/bases/decretos/148-2007/63' },
    ],
    faqs: [
      { pregunta: '¿Desde qué sueldo se paga IRPF en Uruguay en 2026?', respuesta: 'El mínimo no imponible es de 7 BPC, es decir $ 48.048 mensuales. Por encima de ese monto se aplica la escala y luego se restan las deducciones.' },
      { pregunta: '¿Cuánto vale la BPC en 2026?', respuesta: 'La Base de Prestaciones y Contribuciones es de $ 6.864 desde enero de 2026.' },
      { pregunta: '¿Los hijos reducen el IRPF?', respuesta: 'Sí. Cada hijo menor permite deducir 20 BPC al año ($ 11.440 por mes), que los padres pueden asignar a uno solo o repartir a la mitad.' },
    ],
  },
  {
    slug: 'argentina-plazo-fijo-tea',
    pais: 'AR',
    categoria: 'Ahorro e Inversión',
    titulo: 'Calculadora de plazo fijo en pesos (Argentina)',
    tituloSeo: 'Plazo fijo Argentina: calculadora de interés, TEA y TEM',
    descripcion: 'Calculá cuánto rinde un plazo fijo en pesos: interés, monto final, TEA, TEM y renovación con interés compuesto.',
    vigencia: '2026 (plazo mínimo BCRA: 30 días)',
    campos: [
      { id: 'capital', etiqueta: 'Capital inicial (ARS)', tipo: 'number', valor: 1000000, min: 0, paso: 1 },
      { id: 'tna', etiqueta: 'TNA (%)', tipo: 'number', valor: 30, min: 0, max: 1000, paso: 0.01, ayuda: 'El valor inicial es solo un ejemplo: ingresá la tasa que ofrece tu banco.' },
      { id: 'dias', etiqueta: 'Plazo (días)', tipo: 'number', valor: 30, min: 30, max: 3650, paso: 1 },
      { id: 'renovar', etiqueta: 'Renovar capital e intereses al vencimiento', tipo: 'checkbox', valor: false },
      { id: 'cantidadPlazos', etiqueta: 'Cantidad de colocaciones (si renovás)', tipo: 'number', valor: 12, min: 1, max: 120, paso: 1, ayuda: 'Con plazos de 30 días equivale a renovar mensualmente.' },
    ],
    secciones: [
      {
        titulo: 'TNA, TEA y TEM: qué significa cada una',
        parrafos: [
          'La TNA (tasa nominal anual) es la que publica el banco y no capitaliza intereses. El interés de un período es capital × TNA × días / 365.',
          'La TEA muestra el rendimiento de un año reinvirtiendo cada vencimiento: (1 + TNA × días/365)^(365/días) − 1. La TEM es la misma idea llevada a 30 días.',
        ],
      },
      {
        titulo: 'Condiciones del plazo fijo tradicional',
        parrafos: [
          'El BCRA fija un plazo mínimo de 30 días para los depósitos a tasa fija. Cada entidad define su TNA.',
          'La renovación supone que la TNA se mantiene constante, algo que no está garantizado. No se consideran impuestos, retenciones ni inflación.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BCRA: texto ordenado de Depósitos e inversiones a plazo', url: 'https://www.bcra.gob.ar/archivos/Pdfs/texord/t-depinv.pdf' },
      { nombre: 'BCRA: tipos de plazo fijo y rentabilidad (en inglés)', url: 'https://www.bcra.gob.ar/en/fixed-terms-types-terms-and-profitability/' },
    ],
    faqs: [
      { pregunta: '¿Cuál es el plazo mínimo de un plazo fijo en pesos?', respuesta: 'Para un plazo fijo tradicional a tasa fija, el BCRA establece un mínimo de 30 días.' },
      { pregunta: '¿Por qué la TEA es mayor que la TNA?', respuesta: 'Porque la TEA incluye la capitalización: cada vencimiento se reinvierte junto con el interés ganado. En plazos menores a un año siempre supera a la TNA.' },
      { pregunta: '¿Puedo retirar el dinero antes del vencimiento?', respuesta: 'El plazo fijo tradicional no admite cancelación anticipada. Existen instrumentos precancelables con condiciones propias.' },
    ],
  },
  {
    slug: 'mexico-salario-neto-isr',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de salario neto e ISR (México)',
    tituloSeo: 'Salario neto e ISR México 2026: calculadora mensual',
    descripcion: 'Calcula tu sueldo neto mensual en México con la tarifa ISR 2026, el subsidio para el empleo y la cuota obrera del IMSS.',
    vigencia: '2026 (febrero a diciembre)',
    campos: [
      { id: 'salarioBruto', etiqueta: 'Salario bruto mensual (MXN)', tipo: 'number', valor: 20000, min: 0, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el ISR mensual',
        parrafos: [
          'Se ubica el ingreso en la tarifa del artículo 96 de la LISR: cuota fija más un porcentaje sobre el excedente del límite inferior.',
          'Con ingresos mensuales de hasta $ 11,492.66 se resta el subsidio para el empleo ($ 535.65). Si el subsidio supera el impuesto, la retención es cero y la diferencia no se paga al trabajador.',
        ],
      },
      {
        titulo: 'Cuota obrera del IMSS',
        parrafos: [
          'Se estima con un salario base de cotización integrado con prestaciones mínimas de primer año (factor 1.0493), meses de 30.4 días y tope de 25 UMA. Incluye 2.375 % más 0.40 % sobre el excedente de 3 UMA.',
          'Tu recibo puede diferir según antigüedad, prestaciones, días del periodo y zona geográfica. El umbral de salario mínimo utilizado es el general, no el de la Frontera Norte.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'SAT: Anexo 8 de la RMF 2026', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
      { nombre: 'DOF: decreto de subsidio para el empleo 2026', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5777649&fecha=31%2F12%2F2025' },
      { nombre: 'INEGI: valor de la UMA', url: 'https://www.inegi.org.mx/temas/uma/' },
      { nombre: 'CONASAMI: salarios mínimos 2026', url: 'https://www.gob.mx/cms/uploads/attachment/file/1041936/Resoluci_n_SM_2026_DOF251209.pdf' },
      { nombre: 'Ley del Seguro Social', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf' },
    ],
    faqs: [
      { pregunta: '¿Quién recibe el subsidio para el empleo en 2026?', respuesta: 'Quienes tengan ingresos mensuales gravados de hasta $ 11,492.66. El subsidio reduce el ISR a retener.' },
      { pregunta: '¿Se paga ISR con el salario mínimo?', respuesta: 'No. No se retiene ISR a quien en el mes percibe únicamente un salario mínimo, y la cuota obrera del IMSS la cubre el patrón.' },
      { pregunta: '¿Por qué mi nómina quincenal no coincide exactamente?', respuesta: 'Las quincenas usan tarifas propias y días pagados distintos. Además, tus prestaciones pueden elevar el salario base de cotización.' },
    ],
  },
  {
    slug: 'espana-sueldo-neto-irpf',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de sueldo neto e IRPF (España)',
    tituloSeo: 'Sueldo neto España 2026: calculadora de IRPF y nómina',
    descripcion: 'Calcula tu sueldo neto anual y por paga en España: Seguridad Social 2026, IRPF, hijos a cargo y 12 o 14 pagas.',
    vigencia: '2026',
    campos: [
      { id: 'brutoAnual', etiqueta: 'Salario bruto anual (EUR)', tipo: 'number', valor: 30000, min: 0, paso: 1 },
      { id: 'pagas', etiqueta: 'Número de pagas', tipo: 'select', valor: 12, opciones: [{ valor: 12, texto: '12 pagas' }, { valor: 14, texto: '14 pagas' }] },
      { id: 'hijos', etiqueta: 'Hijos a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'hijosMenoresDeTres', etiqueta: 'De ellos, menores de 3 años', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeMinimoHijos', etiqueta: 'Parte del mínimo por hijos que aplicas', tipo: 'select', valor: 50, opciones: [{ valor: 50, texto: '50 % (compartido)' }, { valor: 100, texto: '100 %' }] },
    ],
    secciones: [
      {
        titulo: 'Cotizaciones a la Seguridad Social en 2026',
        parrafos: [
          'Con contrato indefinido el trabajador cotiza un 6,50 %: contingencias comunes 4,70 %, desempleo 1,55 %, formación profesional 0,10 % y MEI 0,15 %, hasta una base máxima de 5.101,20 € al mes. Por encima se aplica la cotización de solidaridad.',
        ],
      },
      {
        titulo: 'Cómo se estima el IRPF',
        parrafos: [
          'Del bruto se restan las cotizaciones, 2.000 € de otros gastos y la reducción por rendimientos del trabajo. A la base se le aplica la escala de referencia (19 % a 47 %) y se descuenta la cuota correspondiente al mínimo personal (5.550 €) y familiar. Los sueldos cercanos al SMI tienen una deducción de hasta 590,89 €.',
          'Es una estimación de la cuota anual, no la retención exacta de tu nómina. No contempla deducciones autonómicas, discapacidad, ascendientes ni los regímenes forales de País Vasco y Navarra.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Orden PJC/297/2026 de cotización', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296' },
      { nombre: 'AEAT: algoritmo de retenciones 2026', url: 'https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/ALGORITMO_2026.pdf' },
      { nombre: 'BOE: Real Decreto-ley 5/2026', url: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-3810' },
      { nombre: 'BOE: Ley 35/2006 del IRPF', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764' },
    ],
    faqs: [
      { pregunta: '¿Cambia el neto anual entre 12 y 14 pagas?', respuesta: 'No. El bruto, las cotizaciones y el IRPF anual son los mismos; solo cambia en cuántas entregas se reparte.' },
      { pregunta: '¿Cuál es la base máxima de cotización en 2026?', respuesta: 'Es de 5.101,20 € mensuales. El exceso tributa por la cotización adicional de solidaridad.' },
      { pregunta: '¿Cómo influyen los hijos en el IRPF?', respuesta: 'Aumentan el mínimo personal y familiar: 2.400 € el primero, 2.700 € el segundo, 4.000 € el tercero y 4.500 € los siguientes, normalmente repartidos entre ambos progenitores.' },
    ],
  },
  {
    slug: 'argentina-sueldo-neto',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de sueldo neto en relación de dependencia (Argentina)',
    tituloSeo: 'Sueldo neto Argentina 2026: calculadora con Ganancias',
    descripcion: 'Calculá tu sueldo en mano en Argentina: jubilación, PAMI, obra social e Impuesto a las Ganancias con los valores de 2026.',
    vigencia: 'julio a diciembre de 2026 (tope de aportes de diciembre de 2026)',
    campos: [
      { id: 'sueldoBruto', etiqueta: 'Sueldo bruto mensual (ARS)', tipo: 'number', valor: 4000000, min: 0, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos menores de 18 a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeDeduccionHijos', etiqueta: 'Deducción por hijos que te corresponde', tipo: 'select', valor: 100, opciones: reparto },
      { id: 'conyugeACargo', etiqueta: 'Tengo cónyuge a cargo', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: '¿Qué descuentos tiene un sueldo en relación de dependencia?',
        parrafos: [
          'Del sueldo bruto se descuentan el 11 % de jubilación, el 3 % para el INSSJP (PAMI) y el 3 % de obra social: 17 % en total.',
          'Los tres aportes se calculan hasta una base máxima, que en diciembre de 2026 es de $ 4.967.183,95. ANSES la actualiza todos los meses.',
        ],
      },
      {
        titulo: 'Cómo se estima el Impuesto a las Ganancias',
        parrafos: [
          'Al bruto se le restan los aportes, la ganancia no imponible, la deducción especial y las cargas de familia. Se suma la doceava parte por el aguinaldo y se aplica la escala progresiva del 5 % al 35 %.',
          'Es una estimación para un mes del segundo semestre de 2026 con sueldo estable. La retención de tu recibo se calcula sobre lo acumulado en el año y puede ser distinta.',
          'El resultado no incluye el cobro del aguinaldo, cuota sindical, prepaga, alquiler, servicio doméstico y otras deducciones, hijos incapacitados para el trabajo, el adicional del 22 % de la zona patagónica ni topes o mínimos especiales de tu convenio.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'ARCA: deducciones del artículo 30, período anual 2026', url: 'https://arca.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/deducciones/documentos/Deducciones-personales-art-30-liq-anual-2026.pdf' },
      { nombre: 'ARCA: escala del artículo 94, período anual 2026', url: 'https://arca.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/declaracion-jurada/documentos/Tabla-Art-94-LIG-liquidacion-anual-y-final-2026.pdf' },
      { nombre: 'Boletín Oficial: Resolución ANSES 327/2026', url: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/351086/20261201' },
      { nombre: 'ARCA: aportes y base imponible máxima', url: 'https://servicioscf.afip.gob.ar/publico/abc/ABCpaso2.aspx?cat=743' },
      { nombre: 'InfoLEG: Ley de Impuesto a las Ganancias', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/44911/texact.htm' },
    ],
    faqs: [
      { pregunta: '¿Desde qué sueldo se paga Ganancias en Argentina?', respuesta: 'Con los valores del segundo semestre de 2026, una persona sin cargas de familia empieza a pagar con un bruto mensual estable de aproximadamente $ 3.505.431.' },
      { pregunta: '¿Cuánto se descuenta de aportes?', respuesta: 'El 17 % del bruto (11 % jubilación, 3 % PAMI y 3 % obra social), hasta la base imponible máxima vigente.' },
      { pregunta: '¿Los hijos reducen Ganancias?', respuesta: 'Sí. Cada hijo menor de 18 años suma una deducción de $ 2.859.060,31 anuales, que puede tomar un progenitor por completo o repartirse al 50 %.' },
    ],
  },
  {
    slug: 'mexico-aguinaldo',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de aguinaldo e ISR (México)',
    tituloSeo: 'Calculadora de aguinaldo 2026 México: neto e ISR',
    descripcion: 'Calcula tu aguinaldo 2026 en México: monto proporcional, parte exenta de 30 UMA, ISR retenido y cantidad neta que recibes.',
    vigencia: '2026 (UMA $ 117.31)',
    campos: [
      { id: 'salarioMensual', etiqueta: 'Salario bruto mensual (MXN)', tipo: 'number', valor: 15000, min: 0, paso: 1 },
      { id: 'diasAguinaldo', etiqueta: 'Días de aguinaldo que da tu empresa', ayuda: 'La ley exige al menos 15.', tipo: 'number', valor: 15, min: 15, max: 365, paso: 1 },
      { id: 'diasTrabajados', etiqueta: 'Días trabajados en 2026', ayuda: '365 si trabajaste todo el año.', tipo: 'number', valor: 365, min: 0, max: 365, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el aguinaldo',
        parrafos: [
          'La Ley Federal del Trabajo fija un mínimo de 15 días de salario, que se paga antes del 20 de diciembre.',
          'El salario diario es el sueldo mensual entre 30. Si no trabajaste el año completo, te toca la parte proporcional: salario diario × días de aguinaldo × días trabajados ÷ 365.',
        ],
      },
      {
        titulo: 'Cuánto ISR paga el aguinaldo',
        parrafos: [
          'Está exento hasta el equivalente a 30 UMA: $ 3,519.30 en 2026. La calculadora supone que no recibiste otras gratificaciones exentas en el año.',
          'Sobre la parte gravada se usa el procedimiento opcional del artículo 174 del Reglamento de la LISR: se mensualiza el monto, se obtiene una tasa con la tarifa mensual 2026 y se aplica a toda la parte gravada.',
          'Tu patrón puede usar el procedimiento general del artículo 96 de la LISR, por lo que la retención de tu recibo puede ser distinta. No se calcula el subsidio para el empleo ni el ajuste anual.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Ley Federal del Trabajo, arts. 87 y 89', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
      { nombre: 'Ley del ISR, arts. 93 fracción XIV y 96', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
      { nombre: 'Reglamento de la Ley del ISR, art. 174', url: 'https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf' },
      { nombre: 'SAT: Anexo 8 de la RMF 2026', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
      { nombre: 'INEGI: valor de la UMA 2026', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
      { nombre: 'DOF: decreto de desindexación del salario mínimo', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016' },
    ],
    faqs: [
      { pregunta: '¿Cuándo deben pagarme el aguinaldo?', respuesta: 'Antes del 20 de diciembre.' },
      { pregunta: '¿Me toca aguinaldo si no cumplí un año o ya no trabajo ahí?', respuesta: 'Sí. Te corresponde la parte proporcional al tiempo trabajado, aunque ya no labores en la empresa en la fecha de pago.' },
      { pregunta: '¿Cuánto del aguinaldo está libre de ISR en 2026?', respuesta: 'Hasta $ 3,519.30, que equivale a 30 UMA de $ 117.31.' },
      { pregunta: '¿Por qué mi retención no coincide con la calculada?', respuesta: 'La empresa puede sumar el aguinaldo gravado al sueldo del mes en lugar de usar el artículo 174, o considerar otros ingresos y el subsidio para el empleo.' },
    ],
  },
  {
    slug: 'uruguay-aguinaldo',
    pais: 'UY',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de aguinaldo (Uruguay)',
    tituloSeo: 'Calculadora de aguinaldo Uruguay 2026: líquido',
    descripcion: 'Calculá tu aguinaldo en Uruguay: monto nominal del semestre, aporte jubilatorio, FONASA, FRL y líquido antes del ajuste de IRPF.',
    vigencia: '2026 (BPC $ 6.864)',
    campos: [
      { id: 'totalSemestre', etiqueta: 'Total nominal cobrado en el semestre (UYU)', ayuda: 'Junio: de diciembre a mayo. Diciembre: de junio a noviembre. No sumes el aguinaldo anterior.', tipo: 'number', valor: 480000, min: 0, paso: 1 },
      { id: 'salarioMensual', etiqueta: 'Sueldo nominal del mes en que cobrás (UYU)', ayuda: 'Sin el aguinaldo. Define tu tasa de FONASA.', tipo: 'number', valor: 80000, min: 0, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'conyugeACargo', etiqueta: 'Tengo cónyuge o concubino a cargo (sin cobertura SNIS propia)', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el aguinaldo',
        parrafos: [
          'El aguinaldo es la doceava parte de los salarios pagados en dinero en los doce meses anteriores al 1 de diciembre. Se cobra en dos partes: en junio, lo generado de diciembre a mayo; en diciembre, lo generado de junio a noviembre.',
          'Para cada parte, sumá lo cobrado en el semestre y dividilo entre 12. No se computan el propio aguinaldo, las participaciones en las ganancias ni las prestaciones en especie.',
        ],
      },
      {
        titulo: 'Qué descuentos tiene',
        parrafos: [
          'Se descuentan el aporte jubilatorio (15 %), el FRL (0,1 %) y el FONASA (entre 3 % y 8 % según tu sueldo mensual y tu familia).',
          'El aporte jubilatorio tiene un tope propio, separado del sueldo: cada medio aguinaldo aporta como máximo sobre $ 144.418 en 2026. La calculadora aplica ese tope, que corresponde al régimen mixto (con AFAP).',
          'El IRPF no se descuenta en este cálculo: el aguinaldo queda fuera de la retención mensual y su impuesto, con la tasa marginal más alta de tus otros ingresos, se salda en el ajuste anual.',
          'No contempla regímenes especiales como el de la construcción.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'MTSS: sueldo anual complementario (Ley 12.840)', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/sueldo-anual-complementario-aguinaldo' },
      { nombre: 'IMPO: Decreto 113/026, fechas de pago 2026', url: 'https://www.impo.com.uy/bases/decretos/113-2026/1' },
      { nombre: 'BPS: Manual de materia gravada', url: 'https://www.bps.gub.uy/bps/file/11618/6/manual-de-materia-gravada.pdf' },
      { nombre: 'IMPO: Decreto 440/997, tope del aguinaldo', url: 'https://www.impo.com.uy/bases/decretos/440-1997' },
      { nombre: 'BPS: valores actuales', url: 'https://www.bps.gub.uy/5478/valores-actuales.html' },
      { nombre: 'BPS: tasas FONASA', url: 'https://www.bps.gub.uy/10314/tasas-fonasa.html' },
      { nombre: 'IMPO: Decreto 148/007, IRPF', url: 'https://www.impo.com.uy/bases/decretos/148-2007' },
    ],
    faqs: [
      { pregunta: '¿Cuándo se paga el aguinaldo en Uruguay?', respuesta: 'En 2026, para la actividad privada: la primera parte en junio y la segunda hasta el 20 de diciembre.' },
      { pregunta: '¿Cómo calculo el aguinaldo si no trabajé todo el semestre?', respuesta: 'Sumá solo lo que efectivamente cobraste en el semestre y dividilo entre 12.' },
      { pregunta: '¿El aguinaldo paga IRPF?', respuesta: 'Sí, pero por separado, con la tasa marginal más alta de tus otros ingresos del trabajo; si esos ingresos no generan impuesto, la tasa es cero. Se salda en el ajuste anual, por lo que puede reflejarse en el sueldo de diciembre.' },
      { pregunta: '¿Qué FONASA se descuenta del aguinaldo?', respuesta: 'La tasa que te corresponde según tu familia y según si tu remuneración del mes, sin contar el aguinaldo, supera 2,5 BPC ($ 17.160).' },
    ],
  },
  {
    slug: 'espana-finiquito',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de finiquito (España)',
    tituloSeo: 'Calculadora de finiquito e indemnización España 2026',
    descripcion: 'Calcula tu finiquito en España: salario pendiente, pagas extra, vacaciones no disfrutadas e indemnización por despido o fin de contrato.',
    vigencia: '2026',
    campos: [
      { id: 'brutoAnual', etiqueta: 'Salario bruto anual (EUR)', ayuda: 'Incluidas las pagas extra.', tipo: 'number', valor: 30000, min: 0, paso: 1 },
      { id: 'pagas', etiqueta: 'Número de pagas', tipo: 'select', valor: 12, opciones: [{ valor: 12, texto: '12 (extras prorrateadas)' }, { valor: 14, texto: '14 (extras aparte)' }] },
      { id: 'tipoCese', etiqueta: 'Motivo del fin del contrato', tipo: 'select', valor: 3, opciones: [{ valor: 1, texto: 'Baja voluntaria o despido disciplinario procedente' }, { valor: 2, texto: 'Despido objetivo o colectivo procedente' }, { valor: 3, texto: 'Despido improcedente' }, { valor: 4, texto: 'Fin de contrato temporal' }] },
      { id: 'anios', etiqueta: 'Antigüedad: años completos', ayuda: 'Desde el 12/02/2012, o desde tu alta si es posterior.', tipo: 'number', valor: 3, min: 0, max: 60, paso: 1 },
      { id: 'meses', etiqueta: 'Antigüedad: meses adicionales', tipo: 'number', valor: 0, min: 0, max: 11, paso: 1 },
      { id: 'dias', etiqueta: 'Antigüedad: días adicionales', tipo: 'number', valor: 0, min: 0, max: 31, paso: 1 },
      { id: 'mesesAntes2012', etiqueta: 'Meses trabajados antes del 12/02/2012', ayuda: 'Solo si ya estabas en la empresa. Un mes incompleto cuenta entero.', tipo: 'number', valor: 0, min: 0, max: 720, paso: 1 },
      { id: 'diasSalarioPendiente', etiqueta: 'Días del último mes sin cobrar', tipo: 'number', valor: 15, min: 0, max: 31, paso: 1 },
      { id: 'devengoPagas', etiqueta: 'Devengo de las pagas extra (si son 14)', ayuda: 'Lo fija tu convenio.', tipo: 'select', valor: 1, opciones: [{ valor: 1, texto: 'Anual' }, { valor: 2, texto: 'Semestral' }] },
      { id: 'diasPagaExtra1', etiqueta: 'Días generados de la primera paga extra', ayuda: 'Días desde que empezó su devengo sin haberla cobrado. Solo con 14 pagas.', tipo: 'number', valor: 0, min: 0, max: 366, paso: 1 },
      { id: 'diasPagaExtra2', etiqueta: 'Días generados de la segunda paga extra', ayuda: 'Con devengo semestral suele ser 0. Solo con 14 pagas.', tipo: 'number', valor: 0, min: 0, max: 366, paso: 1 },
      { id: 'diasVacacionesAnuales', etiqueta: 'Días naturales de vacaciones al año', tipo: 'number', valor: 30, min: 30, max: 365, paso: 1 },
      { id: 'diasTrabajadosAnio', etiqueta: 'Días naturales trabajados este año', tipo: 'number', valor: 180, min: 0, max: 366, paso: 1 },
      { id: 'diasVacacionesDisfrutados', etiqueta: 'Días de vacaciones ya disfrutados', tipo: 'number', valor: 0, min: 0, max: 365, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Qué incluye el finiquito',
        parrafos: [
          'El finiquito liquida lo que la empresa te debe al terminar el contrato: los días de salario sin cobrar, la parte generada de las pagas extra y las vacaciones no disfrutadas. Se cobra aunque te vayas voluntariamente.',
          'La indemnización es un concepto distinto y solo corresponde en algunos casos. La calculadora muestra ambos por separado y su suma, siempre en importes brutos.',
        ],
      },
      {
        titulo: 'Indemnización según el motivo',
        parrafos: [
          'Despido improcedente: 33 días de salario por año, con un máximo de 24 mensualidades (720 días). El tiempo anterior al 12 de febrero de 2012 se calcula a 45 días por año; el total no supera 720 días, salvo que ese periodo anterior ya diera una cifra mayor, con un límite de 42 mensualidades.',
          'Despido objetivo o colectivo: 20 días por año, con un máximo de 12 mensualidades (360 días). Fin de contrato temporal: 12 días por año, salvo en contratos formativos y de sustitución, que no tienen indemnización.',
          'El salario diario es el bruto anual dividido entre 365. En los despidos, un mes incompleto cuenta como entero; en los contratos temporales se calcula por días.',
        ],
      },
      {
        titulo: 'Qué no contempla esta estimación',
        parrafos: [
          'No descuenta IRPF ni cotizaciones a la Seguridad Social. No incluye salarios de tramitación, preaviso no respetado, horas extra, mejoras de convenio ni regímenes especiales (alta dirección, empleados del hogar), ni contratos temporales anteriores a 2015 ni contratos de fomento de la contratación indefinida.',
          'El salario pendiente se calcula con meses de 30 días y las vacaciones con el salario anual entre 365. Tu convenio puede establecer otro criterio.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Estatuto de los Trabajadores', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
      { nombre: 'CGPJ: guía de cálculo de indemnizaciones (julio 2026)', url: 'https://www.poderjudicial.es/stfls/CGPJ/UTILIDADES/Guia_pr%C3%A1ctica_legal_y_jurisprudencial_calculo_indemnizaciones_v06_actualizada_a_julio_2026.pdf' },
      { nombre: 'BOE: Ley 35/2006 del IRPF', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764' },
      { nombre: 'AEAT: cuadro de indemnizaciones exentas', url: 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c02-irpf-cuestiones-generales/sujecion-irpf-aspectos-materiales/delimitacion-negativa-hecho-imponible-rentas-sujetas/rentas-exentas-articulo-7-ley-irpf/indemnizaciones-despido-cese-trabajador/cuadro-resumen.html' },
      { nombre: 'BOE: Directiva 2003/88/CE, vacaciones', url: 'https://www.boe.es/buscar/doc.php?id=DOUE-L-2003-81852' },
    ],
    faqs: [
      { pregunta: '¿Tengo finiquito si me voy voluntariamente?', respuesta: 'Sí. Cobras los días trabajados, la parte de las pagas extra y las vacaciones pendientes, pero no indemnización. Si no respetas el preaviso de tu convenio, la empresa puede descontarlo.' },
      { pregunta: '¿La indemnización por despido paga IRPF?', respuesta: 'La cuantía obligatoria por despido está exenta hasta 180.000 €. En un despido improcedente debe reconocerse en conciliación o por sentencia. La de fin de contrato temporal tributa íntegramente.' },
      { pregunta: '¿El finiquito tributa?', respuesta: 'Sí. El salario pendiente, las pagas extra y las vacaciones tributan como rendimientos del trabajo y cotizan a la Seguridad Social.' },
      { pregunta: '¿Se pueden pagar las vacaciones no disfrutadas?', respuesta: 'Mientras sigues trabajando no pueden cambiarse por dinero, pero al terminar la relación laboral las pendientes se compensan económicamente.' },
    ],
  },
  {
    slug: 'colombia-salario-neto',
    pais: 'CO',
    categoria: 'Salarios e Impuestos',
    titulo: 'Salario neto y retención en la fuente (Colombia)',
    tituloSeo: 'Salario neto Colombia 2026 y retención en la fuente',
    descripcion: 'Calcula tu salario neto en Colombia: salud, pensión, Fondo de Solidaridad y retención en la fuente con la UVT 2026.',
    vigencia: '2026 (UVT $ 52.374, SMMLV $ 1.750.905)',
    campos: [
      { id: 'salario', etiqueta: 'Salario mensual (COP)', tipo: 'number', valor: 5000000, min: 1750905, paso: 1 },
      { id: 'salarioIntegral', etiqueta: 'Tengo salario integral', tipo: 'checkbox', valor: false },
      { id: 'dependientes', etiqueta: 'Tengo dependientes (art. 387 del Estatuto Tributario)', tipo: 'checkbox', valor: false },
      { id: 'medicinaPrepagada', etiqueta: 'Medicina prepagada o seguro de salud al mes (COP)', tipo: 'number', valor: 0, min: 0, paso: 1 },
      { id: 'interesesVivienda', etiqueta: 'Intereses de crédito de vivienda al mes (COP)', tipo: 'number', valor: 0, min: 0, paso: 1 },
    ],
    secciones: [
      {
        titulo: '¿Qué le descuentan a un salario en Colombia?',
        parrafos: [
          'El trabajador aporta 4 % a salud y 4 % a pensión sobre el ingreso base de cotización, con un tope de 25 salarios mínimos. Con salario integral se cotiza sobre el 70 %.',
          'Desde 4 salarios mínimos se suma el Fondo de Solidaridad Pensional: 1 %, que sube gradualmente hasta 2 % por encima de 20 salarios mínimos.',
          'Quien gana hasta dos salarios mínimos ($ 3.501.810) recibe además el auxilio de transporte de $ 249.095, cuando en su lugar de trabajo hay transporte público. La calculadora lo suma automáticamente.',
        ],
      },
      {
        titulo: 'Cómo se calcula la retención en la fuente',
        parrafos: [
          'Al ingreso se le restan los aportes obligatorios, las deducciones (dependientes, salud prepagada e intereses de vivienda, cada una con tope) y una renta exenta del 25 %, limitada a 790 UVT al año.',
          'Deducciones y rentas exentas no pueden superar el 40 % del ingreso neto ni 1.340 UVT al año. Aquí los topes anuales se aplican por doceavas partes. Sobre la base se usa la tabla del artículo 383: no se retiene hasta 95 UVT ($ 4.975.530).',
          'Se usa el procedimiento 1. No se incluyen prima, cesantías, horas extra, aportes voluntarios a pensión o cuentas AFC, ni el redondeo que haga tu nómina.',
        ],
      },
      {
        titulo: 'Vigencia de los parámetros',
        parrafos: [
          'Los valores corresponden a 2026. En 2027 cambian el salario mínimo, el auxilio de transporte y la UVT, y desde el 1 de abril de 2027 rige la reforma pensional (Ley 2381 de 2024).',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DIAN: Resolución 238 de 2025, UVT 2026', url: 'https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0238_2025.htm' },
      { nombre: 'Decreto 159 de 2026: salario mínimo', url: 'https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_0159_2026.htm' },
      { nombre: 'Decreto 1470 de 2025: auxilio de transporte', url: 'https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_1470_2025.htm' },
      { nombre: 'Ley 1122 de 2007: aporte a salud', url: 'http://www.secretariasenado.gov.co/senado/basedoc/ley_1122_2007.html' },
      { nombre: 'Ley 797 de 2003: pensión y Fondo de Solidaridad', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=7223' },
      { nombre: 'Estatuto Tributario: arts. 383, 387 y 388', url: 'http://www.secretariasenado.gov.co/senado/basedoc/estatuto_tributario_pr015.html' },
      { nombre: 'Decreto 359 de 2020: tabla de retención', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=110434' },
      { nombre: 'Decreto 2231 de 2023: renta exenta y límites', url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=227330' },
    ],
    faqs: [
      { pregunta: '¿Desde qué salario hay retención en la fuente en 2026?', respuesta: 'Se retiene cuando la base depurada supera 95 UVT ($ 4.975.530). Como antes se restan aportes y la renta exenta, sin otras deducciones ocurre con salarios de alrededor de $ 7,3 millones.' },
      { pregunta: '¿Cuánto es el salario neto de un mínimo en 2026?', respuesta: 'Con auxilio de transporte se reciben $ 1.859.927,60: $ 2.000.000 menos $ 140.072,40 de salud y pensión.' },
      { pregunta: '¿El auxilio de transporte paga salud y pensión?', respuesta: 'No entra en la base de cotización, pero sí se suma a los ingresos laborales al calcular la retención.' },
      { pregunta: '¿Cuánto vale la UVT en 2026?', respuesta: 'La Unidad de Valor Tributario de 2026 es de $ 52.374, según la Resolución 238 de 2025 de la DIAN.' },
    ],
  },
  {
    slug: 'chile-sueldo-liquido',
    pais: 'CL',
    categoria: 'Salarios e Impuestos',
    titulo: 'Sueldo líquido e impuesto de segunda categoría (Chile)',
    tituloSeo: 'Sueldo líquido Chile 2026 e impuesto de 2.ª categoría',
    descripcion: 'Calcula tu sueldo líquido en Chile: AFP, salud, seguro de cesantía e Impuesto Único de Segunda Categoría con la tabla del SII.',
    vigencia: 'Diciembre 2026 (UF $ 41.678,50, UTM $ 72.802)',
    campos: [
      { id: 'sueldoImponible', etiqueta: 'Sueldo imponible mensual (CLP)', ayuda: 'Incluye gratificación, comisiones y horas extra.', tipo: 'number', valor: 1500000, min: 1, paso: 1 },
      { id: 'noImponible', etiqueta: 'Colación, movilización y otros no imponibles (CLP)', tipo: 'number', valor: 0, min: 0, paso: 1 },
      {
        id: 'afp', etiqueta: 'Tu AFP', tipo: 'select', valor: 2,
        opciones: [
          { valor: 0, texto: 'Capital (1,44 %)' },
          { valor: 1, texto: 'Cuprum (1,44 %)' },
          { valor: 2, texto: 'Habitat (1,27 %)' },
          { valor: 3, texto: 'Modelo (0,58 %)' },
          { valor: 4, texto: 'PlanVital (1,16 %)' },
          { valor: 5, texto: 'Provida (1,45 %)' },
          { valor: 6, texto: 'Uno (0,46 %)' },
        ],
      },
      { id: 'planIsapreUf', etiqueta: 'Plan de Isapre en UF (0 si estás en Fonasa)', tipo: 'number', valor: 0, min: 0, max: 100, paso: 0.001 },
      {
        id: 'contrato', etiqueta: 'Tipo de contrato', tipo: 'select', valor: 1,
        opciones: [
          { valor: 1, texto: 'Indefinido (menos de 11 años)' },
          { valor: 0, texto: 'Plazo fijo, por obra, casa particular o más de 11 años' },
        ],
      },
    ],
    secciones: [
      {
        titulo: '¿Qué descuentos tiene un sueldo en Chile?',
        parrafos: [
          'De la remuneración imponible se descuentan el 10 % para tu cuenta de AFP, la comisión de la AFP, el 7 % de salud (o el valor de tu plan de Isapre, si es mayor) y, con contrato indefinido, el 0,6 % del seguro de cesantía.',
          'La AFP y la salud se calculan hasta un tope de 90 UF ($ 3.751.065) y la cesantía hasta 135,2 UF ($ 5.634.933). El seguro de invalidez y sobrevivencia y la cotización de la reforma previsional los paga el empleador.',
        ],
      },
      {
        titulo: 'Cómo se calcula el Impuesto Único de Segunda Categoría',
        parrafos: [
          'La base tributable es el sueldo imponible menos las cotizaciones de AFP, comisión, cesantía y salud. La salud se rebaja como máximo hasta el 7 % del tope imponible ($ 262.575).',
          'A esa base se le aplica el factor del tramo y se resta la cantidad a rebajar de la tabla del SII. No se paga impuesto hasta 13,5 UTM ($ 982.827) y la tasa marginal máxima es 40 %.',
          'No se incluyen APV, trabajo pesado, rebajas por zona extrema, pensionados ni otros descuentos como créditos o cuotas sindicales. Se supone que los haberes no imponibles tampoco tributan.',
        ],
      },
      {
        titulo: 'Vigencia de los parámetros',
        parrafos: [
          'Los montos corresponden a las remuneraciones de diciembre de 2026. La tabla del impuesto cambia cada mes con la UTM, los topes en pesos varían con la UF y el tope en UF se reajusta cada año.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'SII: Impuesto Único de Segunda Categoría 2026', url: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm' },
      { nombre: 'SII: valor de la UF 2026', url: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm' },
      { nombre: 'Superintendencia de Pensiones: topes imponibles 2026', url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16921.html' },
      { nombre: 'Superintendencia de Pensiones: cotización obligatoria', url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9908.html' },
      { nombre: 'Superintendencia de Pensiones: comisiones de las AFP', url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-2815.html' },
      { nombre: 'Ley 19.728: seguro de cesantía', url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979' },
      { nombre: 'SII: Circular 59 de 2001, cesantía e impuesto', url: 'https://www.sii.cl/documentos/circulares/2001/circu59.htm' },
      { nombre: 'SII: rebaja de la cotización de salud', url: 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_1468.htm' },
    ],
    faqs: [
      { pregunta: '¿Desde qué sueldo se paga impuesto de segunda categoría?', respuesta: 'En diciembre de 2026, cuando la base tributable supera $ 982.827 (13,5 UTM). Como antes se restan las cotizaciones, en general corresponde a un sueldo imponible de alrededor de $ 1,2 millones.' },
      { pregunta: '¿Qué AFP cobra la comisión más baja?', respuesta: 'De las comisiones usadas en esta calculadora, la menor es la de Uno (0,46 %) y la mayor la de Provida (1,45 %). La comisión no es el único factor para elegir AFP.' },
      { pregunta: '¿El plan de Isapre reduce el impuesto?', respuesta: 'Sí, pero solo hasta el 7 % del tope imponible. Lo que pagues por sobre ese monto se descuenta de tu líquido sin rebajar la base tributable.' },
      { pregunta: '¿Se descuenta seguro de cesantía con contrato a plazo fijo?', respuesta: 'No. En los contratos a plazo fijo o por obra lo financia el empleador. Con contrato indefinido pagas 0,6 %, por un máximo de 11 años en cada relación laboral.' },
    ],
  },
  {
    slug: 'argentina-aguinaldo-sac',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de aguinaldo (SAC) en Argentina',
    tituloSeo: 'Aguinaldo Argentina: calculadora SAC diciembre 2026',
    descripcion: 'Calculá tu aguinaldo de diciembre de 2026: SAC completo o proporcional, con jubilación, PAMI, obra social y tope de aportes.',
    vigencia: 'segundo semestre de 2026 (tope de aportes de diciembre de 2026)',
    campos: [
      { id: 'mejorSueldo', etiqueta: 'Mejor sueldo bruto mensual de julio a diciembre (ARS)', tipo: 'number', valor: 2000000, min: 0, paso: 1 },
      { id: 'diasTrabajados', etiqueta: 'Días trabajados en el semestre', tipo: 'number', valor: 184, min: 0, max: 184, paso: 1, ayuda: 'Semestre completo: 184 días corridos.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el aguinaldo',
        parrafos: [
          'El Sueldo Anual Complementario se paga en dos cuotas. Cada una es el 50 % de la mayor remuneración mensual devengada por todo concepto en el semestre.',
          'Si no trabajaste el semestre completo, se paga en proporción al tiempo trabajado. Esta calculadora usa días corridos sobre los 184 del semestre julio-diciembre; tu liquidación puede usar otro criterio (por ejemplo, meses o base de 180 días) y dar una pequeña diferencia.',
          'La segunda cuota vence el 18 de diciembre. Si el sueldo de diciembre resulta distinto del estimado, la diferencia se paga junto con el sueldo de diciembre.',
        ],
      },
      {
        titulo: 'Qué descuentos tiene',
        parrafos: [
          'Sobre el aguinaldo se aportan el 11 % de jubilación, el 3 % de INSSJP (PAMI) y el 3 % de obra social.',
          'El tope se calcula aparte del sueldo del mes: para el semestre completo es la mitad de la base imponible máxima de diciembre de 2026 ($ 4.967.183,95). Si es proporcional, es esa base dividida 360 y multiplicada por los días trabajados, sin superar la mitad.',
          'El resultado no incluye el Impuesto a las Ganancias, cuota sindical ni otros descuentos de convenio, y no contempla el régimen de personal de casas particulares.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'InfoLEG: Ley de Contrato de Trabajo, arts. 121 a 123', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm' },
      { nombre: 'InfoLEG: Decreto 1078/84, reglamentario de la Ley 23.041', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/105000-109999/105143/norma.htm' },
      { nombre: 'InfoLEG: Ley 24.241 y reglamentación del art. 9', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/10000-14999/10844/texact.htm' },
      { nombre: 'ARCA: Guía 31 de Libro de Sueldos Digital, topes de aportes', url: 'https://www.afip.gob.ar/librodesueldosdigital/documentos/nuevos/g31-topes-lsd.pdf' },
      { nombre: 'Boletín Oficial: Resolución ANSES 327/2026', url: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/351086/20261201' },
    ],
    faqs: [
      { pregunta: '¿Cuándo se cobra el aguinaldo de diciembre?', respuesta: 'La segunda cuota vence el 18 de diciembre de cada año y la primera el 30 de junio.' },
      { pregunta: '¿Cómo se calcula si entré a trabajar a mitad del semestre?', respuesta: 'Se toma el 50 % del mejor sueldo y se paga la proporción del tiempo trabajado dentro del semestre.' },
      { pregunta: '¿Qué pasa con el aguinaldo si renuncio o me despiden?', respuesta: 'Cualquiera sea la causa de la extinción, corresponde el aguinaldo proporcional a la parte del semestre trabajada hasta que dejás el puesto.' },
      { pregunta: '¿El aguinaldo tiene descuentos?', respuesta: 'Sí. Se descuenta el 17 % de aportes (jubilación, PAMI y obra social) hasta su tope propio, y puede corresponder Ganancias.' },
    ],
  },
  {
    slug: 'mexico-finiquito-liquidacion',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de finiquito y liquidación laboral (México)',
    tituloSeo: 'Calculadora de finiquito y liquidación México 2026',
    descripcion: 'Calcula tu finiquito o liquidación en México 2026: aguinaldo, vacaciones, prima de antigüedad, indemnización de 3 meses e ISR estimado.',
    vigencia: 'bajas del 01/02/2026 al 31/12/2026',
    campos: [
      { id: 'salarioMensual', etiqueta: 'Salario bruto mensual, cuota diaria × 30 (MXN)', tipo: 'number', valor: 15000, min: 0, paso: 1 },
      { id: 'tipoBaja', etiqueta: 'Motivo de la baja', tipo: 'select', valor: 3, opciones: [{ valor: 1, texto: 'Renuncia voluntaria' }, { valor: 2, texto: 'Despido justificado' }, { valor: 3, texto: 'Despido injustificado' }, { valor: 4, texto: 'Rescisión por culpa del patrón' }] },
      { id: 'aniosCompletos', etiqueta: 'Antigüedad: años completos', tipo: 'number', valor: 3, min: 0, max: 60, paso: 1 },
      { id: 'diasDesdeAniversario', etiqueta: 'Días desde tu último aniversario laboral', ayuda: 'Con menos de un año, los días desde tu ingreso.', tipo: 'number', valor: 180, min: 0, max: 364, paso: 1 },
      { id: 'diasTrabajadosAnio', etiqueta: 'Días trabajados en 2026', tipo: 'number', valor: 180, min: 0, max: 365, paso: 1 },
      { id: 'diasSalarioPendiente', etiqueta: 'Días de salario sin cobrar', tipo: 'number', valor: 15, min: 0, max: 31, paso: 1 },
      { id: 'diasAguinaldo', etiqueta: 'Días de aguinaldo al año', ayuda: 'La ley exige al menos 15.', tipo: 'number', valor: 15, min: 15, max: 365, paso: 1 },
      { id: 'porcentajePrimaVacacional', etiqueta: 'Prima vacacional (%)', ayuda: 'La ley exige al menos 25 %.', tipo: 'number', valor: 25, min: 25, max: 100, paso: 1 },
      { id: 'diasVacacionesPendientes', etiqueta: 'Vacaciones de años anteriores sin disfrutar (días)', tipo: 'number', valor: 0, min: 0, max: 365, paso: 1 },
      { id: 'diasVacacionesDisfrutados', etiqueta: 'Vacaciones ya disfrutadas desde tu último aniversario (días)', tipo: 'number', valor: 0, min: 0, max: 365, paso: 1 },
      { id: 'zonaFronteraNorte', etiqueta: 'Trabajo en la Zona Libre de la Frontera Norte', tipo: 'checkbox', valor: false },
      { id: 'incluirVeinteDias', etiqueta: 'Incluir 20 días por año en el despido injustificado', ayuda: 'Solo procede en los casos de los arts. 49 y 50 de la LFT.', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Diferencia entre finiquito y liquidación',
        parrafos: [
          'El finiquito es lo que ya ganaste y te deben al salir, sea cual sea el motivo: salario pendiente, aguinaldo proporcional, vacaciones y prima vacacional.',
          'La liquidación agrega los pagos por separación: indemnización de 3 meses, 20 días por año cuando corresponde y prima de antigüedad de 12 días por año.',
        ],
      },
      {
        titulo: 'Qué te toca según el motivo',
        parrafos: [
          'Renuncia: finiquito, y prima de antigüedad si tienes al menos 15 años de servicio.',
          'Despido justificado: finiquito y prima de antigüedad.',
          'Despido injustificado: finiquito, 3 meses de salario integrado y prima de antigüedad. Los 20 días por año no son automáticos: proceden, por ejemplo, cuando el patrón queda eximido de reinstalarte.',
          'Rescisión por culpa del patrón: finiquito, 3 meses, 20 días por año y prima de antigüedad.',
        ],
      },
      {
        titulo: 'Cómo se calculan los montos',
        parrafos: [
          'El salario diario es el mensual entre 30. Para la indemnización se integra con el aguinaldo y la prima vacacional; no se consideran otras prestaciones, como vales, bonos o comisiones.',
          'La prima de antigüedad usa la cuota diaria, con un mínimo de un salario mínimo y un tope de dos: $ 630.08 en la zona general y $ 881.74 en la frontera norte en 2026. Las fracciones de año se pagan en proporción.',
        ],
      },
      {
        titulo: 'ISR estimado',
        parrafos: [
          'Están exentos hasta 30 UMA de aguinaldo, 15 UMA de prima vacacional y, en los pagos por separación, 90 UMA por año de servicio (una fracción de más de seis meses cuenta como año). La UMA 2026 es de $ 117.31. Se supone que no usaste antes esas exenciones en el año.',
          'El aguinaldo y la prima vacacional gravados siguen el artículo 174 del Reglamento de la LISR; los pagos por separación, la tasa del último sueldo mensual; el salario y las vacaciones, la tasa media de la tarifa mensual. No se calcula el subsidio para el empleo ni el ajuste anual, así que la retención real puede diferir.',
        ],
      },
      {
        titulo: 'Qué no incluye',
        parrafos: [
          'No incluye salarios vencidos ni intereses de un juicio, contratos por tiempo determinado, trabajo en plataformas digitales, muerte o incapacidad, ni mejoras de tu contrato. Las bajas a partir del 1 de enero de 2027 usan salarios mínimos distintos ($ 348.12 general y $ 462.91 en la frontera).',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Ley Federal del Trabajo', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
      { nombre: 'Ley del ISR, arts. 93, 95 y 96', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
      { nombre: 'Reglamento de la Ley del ISR, arts. 172 y 174', url: 'https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf' },
      { nombre: 'SAT: Anexo 8 de la RMF 2026', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
      { nombre: 'INEGI: valor de la UMA 2026', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
      { nombre: 'CONASAMI: salarios mínimos 2026', url: 'https://www.gob.mx/cms/uploads/attachment/file/1041936/Resoluci_n_SM_2026_DOF251209.pdf' },
    ],
    faqs: [
      { pregunta: '¿Qué me pagan si renuncio?', respuesta: 'El salario pendiente, el aguinaldo proporcional, las vacaciones y su prima. La prima de antigüedad solo si cumpliste 15 años de servicio.' },
      { pregunta: '¿Siempre me tocan 20 días por año si me despiden?', respuesta: 'No. La Ley Federal del Trabajo los prevé cuando el patrón queda eximido de reinstalarte (art. 49) o cuando tú rescindes por culpa del patrón (art. 52).' },
      { pregunta: '¿Cuántos días de vacaciones me corresponden?', respuesta: '12 el primer año, 2 más cada año hasta 20 en el quinto, y a partir del sexto 2 días más por cada 5 años de servicio.' },
      { pregunta: '¿La liquidación paga ISR?', respuesta: 'Solo la parte que exceda 90 UMA por año de servicio, que en 2026 son $ 10,557.90 por año.' },
    ],
  },
  {
    slug: 'argentina-indemnizacion-despido',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de indemnización por despido (Argentina)',
    tituloSeo: 'Indemnización por despido Argentina 2026: calculadora',
    descripcion: 'Calculá tu indemnización por despido sin causa con la Ley 27.802: antigüedad, preaviso, integración del mes, aguinaldo y vacaciones.',
    vigencia: '2026 (Ley 27.802, desde el 6 de marzo de 2026)',
    campos: [
      { id: 'mejorRemuneracion', etiqueta: 'Mejor sueldo bruto mensual, normal y habitual del último año (ARS)', tipo: 'number', valor: 1500000, min: 0, paso: 1, ayuda: 'No incluyas aguinaldo, vacaciones ni premios que no sean mensuales.' },
      { id: 'sueldoActual', etiqueta: 'Sueldo bruto mensual actual (ARS)', tipo: 'number', valor: 1500000, min: 0, paso: 1 },
      { id: 'topeConvenio', etiqueta: 'Tope indemnizatorio de tu convenio (ARS, 0 si no lo sabés)', tipo: 'number', valor: 0, min: 0, paso: 1, ayuda: 'Es 3 veces el salario promedio del convenio. Con 0 no se aplica tope.' },
      { id: 'anios', etiqueta: 'Antigüedad: años completos', tipo: 'number', valor: 3, min: 0, max: 60, paso: 1 },
      { id: 'meses', etiqueta: 'Antigüedad: meses adicionales', tipo: 'number', valor: 4, min: 0, max: 11, paso: 1 },
      { id: 'dias', etiqueta: 'Antigüedad: días adicionales', tipo: 'number', valor: 0, min: 0, max: 30, paso: 1 },
      { id: 'diaDespido', etiqueta: 'Día del despido', tipo: 'number', valor: 15, min: 1, max: 31, paso: 1 },
      { id: 'mesDespido', etiqueta: 'Mes del despido', tipo: 'select', valor: 6, opciones: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map((texto, i) => ({ valor: i + 1, texto })) },
      { id: 'mesesPrueba', etiqueta: 'Período de prueba según tu convenio', tipo: 'select', valor: 6, opciones: [{ valor: 6, texto: '6 meses (regla general)' }, { valor: 8, texto: '8 meses (empresas de 6 a 100 trabajadores)' }, { valor: 12, texto: '12 meses (empresas de hasta 5 trabajadores)' }] },
      { id: 'preavisoOtorgado', etiqueta: 'Me dieron el preaviso completo', tipo: 'checkbox', valor: false },
      { id: 'incluirSac', etiqueta: 'Sumar aguinaldo sobre preaviso, integración y vacaciones', tipo: 'checkbox', valor: true, ayuda: 'Criterio de liquidación habitual; no figura en los artículos de indemnización.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula la indemnización por antigüedad',
        parrafos: [
          'El artículo 245 de la Ley de Contrato de Trabajo fija un mes de sueldo por cada año de servicio o fracción mayor de tres meses, con un mínimo de un mes.',
          'La base es la mejor remuneración mensual, normal y habitual del último año. Desde la Ley 27.802 no inciden el aguinaldo, las vacaciones ni los premios que no sean mensuales.',
          'La base no puede superar 3 veces el salario mensual promedio del convenio colectivo, pero el tope nunca puede dejarla por debajo del 67 % de tu remuneración.',
        ],
      },
      {
        titulo: 'Qué más se paga al despedir sin causa',
        parrafos: [
          'Si no hubo preaviso, se paga un mes de sueldo (hasta 5 años de antigüedad) o dos meses (más de 5), más la integración: los días que faltan para terminar el mes.',
          'Además corresponden los días trabajados del mes, el aguinaldo proporcional del semestre y las vacaciones proporcionales, calculadas como sueldo dividido 25 por día.',
          'Durante el período de prueba no hay indemnización por antigüedad, preaviso ni integración del mes.',
        ],
      },
      {
        titulo: 'Qué no incluye esta estimación',
        parrafos: [
          'Los montos son brutos, antes de aportes, retenciones u otros descuentos que correspondan. El cálculo usa un año de 365 días.',
          'No contempla agravantes (discriminación, embarazo, matrimonio, tutela sindical), fondos de cese laboral por convenio, estatutos especiales, contratos a plazo fijo ni despidos por fuerza mayor.',
          'La Ley 27.802 fue cuestionada judicialmente. Ante un despido, consultá con un abogado laboralista o con tu sindicato, sobre todo si ocurrió antes del 6 de marzo de 2026.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'InfoLEG: Ley de Contrato de Trabajo (texto actualizado)', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm' },
      { nombre: 'InfoLEG: Ley 27.802 de Modernización Laboral', url: 'https://servicios.infoleg.gob.ar/infolegInternet/verNorma.do?id=423680' },
    ],
    faqs: [
      { pregunta: '¿Cuánto me corresponde por año trabajado?', respuesta: 'Un mes de la mejor remuneración mensual, normal y habitual por cada año o fracción mayor de tres meses, sujeto al tope de tu convenio.' },
      { pregunta: '¿El aguinaldo entra en la base de la indemnización?', respuesta: 'No. El artículo 245, según la Ley 27.802, excluye el aguinaldo, las vacaciones y los premios que no se pagan todos los meses.' },
      { pregunta: '¿Cuál es el tope de la indemnización en 2026?', respuesta: 'No hay un monto único: depende de cada convenio colectivo y equivale a 3 veces su salario mensual promedio, excluida la antigüedad. La base nunca baja del 67 % de tu remuneración por efecto del tope.' },
      { pregunta: '¿Me pagan indemnización si estoy en período de prueba?', respuesta: 'No corresponde indemnización por antigüedad ni preaviso. Sí los días trabajados, el aguinaldo y las vacaciones proporcionales.' },
    ],
  },
  {
    slug: 'espana-indemnizacion-despido',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de indemnización por despido (España)',
    tituloSeo: 'Indemnización por despido 2026: calculadora España',
    descripcion: 'Calcula tu indemnización por despido en España a partir de tus fechas: improcedente (33 y 45 días), objetivo (20 días), topes y exención de IRPF.',
    vigencia: '2026',
    campos: [
      { id: 'brutoAnual', etiqueta: 'Salario bruto anual (EUR)', ayuda: 'Incluidas las pagas extra.', tipo: 'number', valor: 30000, min: 0, paso: 1 },
      { id: 'causa', etiqueta: 'Tipo de despido', tipo: 'select', valor: 2, opciones: [{ valor: 2, texto: 'Improcedente' }, { valor: 1, texto: 'Objetivo o colectivo (procedente)' }, { valor: 3, texto: 'Disciplinario procedente' }] },
      { id: 'diaAlta', etiqueta: 'Alta en la empresa: día', tipo: 'number', valor: 1, min: 1, max: 31, paso: 1 },
      { id: 'mesAlta', etiqueta: 'Alta en la empresa: mes', tipo: 'number', valor: 1, min: 1, max: 12, paso: 1 },
      { id: 'anioAlta', etiqueta: 'Alta en la empresa: año', tipo: 'number', valor: 2019, min: 1950, max: 2100, paso: 1 },
      { id: 'diaCese', etiqueta: 'Fecha del despido: día', ayuda: 'Último día de contrato.', tipo: 'number', valor: 31, min: 1, max: 31, paso: 1 },
      { id: 'mesCese', etiqueta: 'Fecha del despido: mes', tipo: 'number', valor: 12, min: 1, max: 12, paso: 1 },
      { id: 'anioCese', etiqueta: 'Fecha del despido: año', tipo: 'number', valor: 2026, min: 2012, max: 2100, paso: 1 },
      { id: 'diasPreavisoIncumplido', etiqueta: 'Días de preaviso no concedidos', ayuda: 'Solo en despido objetivo: de 0 a 15.', tipo: 'number', valor: 0, min: 0, max: 15, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Cuánto corresponde según el tipo de despido',
        parrafos: [
          'Despido improcedente: 33 días de salario por año de servicio, con un máximo de 24 mensualidades (720 días).',
          'Despido objetivo o colectivo procedente: 20 días por año, con un máximo de 12 mensualidades (360 días). Además, el despido objetivo exige 15 días de preaviso; si no se conceden, se pagan.',
          'Despido disciplinario declarado procedente: no hay indemnización, aunque sí se cobra el finiquito.',
        ],
      },
      {
        titulo: 'Contratos anteriores al 12 de febrero de 2012',
        parrafos: [
          'En el despido improcedente, el tiempo trabajado hasta el 11 de febrero de 2012 se calcula a 45 días por año y el posterior a 33. Cada periodo se redondea por separado a meses completos.',
          'El total no supera 720 días, salvo que el periodo anterior a 2012 ya diera una cifra mayor. En ese caso, esa cifra es el máximo, sin pasar de 42 mensualidades (1.260 días).',
        ],
      },
      {
        titulo: 'Cómo se calcula y qué no incluye',
        parrafos: [
          'El salario diario es el bruto anual dividido entre 365. La antigüedad se cuenta desde el alta hasta el último día, y un mes incompleto cuenta como entero.',
          'No incluye el finiquito (salario pendiente, pagas extra y vacaciones), salarios de tramitación, despidos nulos, mejoras de convenio, alta dirección, empleados del hogar, fin de contrato temporal ni reglas especiales de los contratos de fomento de la contratación indefinida. Es una estimación orientativa.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Estatuto de los Trabajadores (arts. 53, 56 y DT 11.ª)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
      { nombre: 'CGPJ: guía de cálculo de indemnizaciones (julio 2026)', url: 'https://www.poderjudicial.es/stfls/CGPJ/UTILIDADES/Guia_pr%C3%A1ctica_legal_y_jurisprudencial_calculo_indemnizaciones_v06_actualizada_a_julio_2026.pdf' },
      { nombre: 'BOE: Ley 35/2006 del IRPF (art. 7.e)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764' },
    ],
    faqs: [
      { pregunta: '¿La indemnización por despido paga IRPF?', respuesta: 'La cuantía obligatoria según el Estatuto está exenta hasta 180.000 €. El exceso tributa, igual que las mejoras pactadas. En un despido improcedente, debe reconocerse en conciliación administrativa o por resolución judicial.' },
      { pregunta: '¿Qué plazo tengo para reclamar un despido?', respuesta: '20 días hábiles desde el despido. La solicitud de conciliación interrumpe el plazo.' },
      { pregunta: '¿La indemnización es lo mismo que el finiquito?', respuesta: 'No. El finiquito liquida lo que ya has generado (salario, pagas extra y vacaciones) y se cobra siempre. La indemnización solo corresponde en algunos ceses.' },
      { pregunta: '¿Quién decide entre readmisión e indemnización?', respuesta: 'En un despido improcedente decide la empresa, en los cinco días siguientes a la notificación de la sentencia. Si la persona despedida es representante legal de los trabajadores o delegado sindical, decide ella.' },
    ],
  },
  {
    slug: 'mexico-prima-vacacional',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de vacaciones y prima vacacional (México)',
    tituloSeo: 'Vacaciones y prima vacacional 2026 México: calculadora',
    descripcion: 'Calcula cuántos días de vacaciones te tocan en México, cuánto te pagan de prima vacacional y el ISR que te retienen en 2026.',
    vigencia: '2026 (UMA $ 117.31)',
    campos: [
      { id: 'salarioMensual', etiqueta: 'Salario bruto mensual (MXN)', tipo: 'number', valor: 15000, min: 0, paso: 1 },
      { id: 'aniosServicio', etiqueta: 'Años cumplidos en la empresa', ayuda: 'Al menos 1.', tipo: 'number', valor: 1, min: 1, max: 60, paso: 1 },
      { id: 'porcentajePrima', etiqueta: 'Prima vacacional (%)', ayuda: 'La ley exige al menos 25 %.', tipo: 'number', valor: 25, min: 25, max: 100, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Cuántos días de vacaciones te tocan',
        parrafos: [
          'Con un año cumplido son al menos 12 días laborables. Aumentan 2 días por año hasta llegar a 20 en el quinto.',
          'A partir del sexto año suben 2 días por cada cinco de servicio: 22 días de los 6 a los 10 años, 24 de los 11 a los 15, 26 de los 16 a los 20, y así sucesivamente.',
        ],
      },
      {
        titulo: 'Cómo se calcula la prima vacacional',
        parrafos: [
          'Salario diario (sueldo mensual entre 30) × días de vacaciones × porcentaje de prima. El mínimo legal es 25 %, y es un pago adicional al salario de los días que descansas.',
          'Con $ 15,000 al mes y un año de antigüedad: $ 500 diarios × 12 días = $ 6,000 de vacaciones, y la prima del 25 % es de $ 1,500.',
        ],
      },
      {
        titulo: 'Cuánto ISR paga la prima vacacional',
        parrafos: [
          'Está exenta hasta el equivalente a 15 UMA al año: $ 1,759.65 en 2026. La calculadora supone que no recibiste otra prima vacacional exenta en el año.',
          'Sobre el excedente se usa el procedimiento opcional del artículo 174 del Reglamento de la LISR con la tarifa mensual 2026. Tu patrón puede usar el procedimiento general, por lo que tu recibo puede ser distinto.',
          'No se calcula el ISR del salario de los días de vacaciones ni el subsidio para el empleo.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Ley Federal del Trabajo, arts. 76 a 81 y 89', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf' },
      { nombre: 'Ley del ISR, arts. 93 fracción XIV y 96', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
      { nombre: 'Reglamento de la Ley del ISR, art. 174', url: 'https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf' },
      { nombre: 'SAT: Anexo 8 de la RMF 2026', url: 'https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf' },
      { nombre: 'INEGI: valor de la UMA', url: 'https://www.inegi.org.mx/temas/uma/' },
      { nombre: 'DOF: decreto de desindexación del salario mínimo', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016' },
    ],
    faqs: [
      { pregunta: '¿Cuándo puedo tomar mis vacaciones?', respuesta: 'La empresa debe concederlas dentro de los seis meses siguientes a cada aniversario laboral.' },
      { pregunta: '¿Me pueden pagar las vacaciones en lugar de darme los días?', respuesta: 'No. Las vacaciones no pueden cambiarse por dinero. Solo si la relación de trabajo termina se paga la parte proporcional.' },
      { pregunta: '¿Tengo que tomar todos los días seguidos?', respuesta: 'La ley prevé al menos 12 días continuos, pero tú puedes pedir que se distribuyan en la forma y tiempo que necesites.' },
      { pregunta: '¿Qué pasa si salgo antes de cumplir un año?', respuesta: 'Te corresponden vacaciones y prima proporcionales al tiempo trabajado. Puedes estimarlas con la calculadora de finiquito.' },
      { pregunta: '¿Cuánto de la prima vacacional está libre de ISR en 2026?', respuesta: 'Hasta $ 1,759.65, que equivale a 15 UMA de $ 117.31.' },
    ],
  },
  {
    slug: 'argentina-vacaciones',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de vacaciones y plus vacacional (Argentina)',
    tituloSeo: 'Vacaciones y plus vacacional Argentina 2026: calculadora',
    descripcion: 'Calculá cuántos días de vacaciones te corresponden y cuánto se cobra, con el plus vacacional, según la Ley de Contrato de Trabajo.',
    vigencia: 'vacaciones 2026 (LCT con las modificaciones de la Ley 27.802)',
    campos: [
      { id: 'sueldoMensual', etiqueta: 'Sueldo bruto mensual al tomar las vacaciones (ARS)', tipo: 'number', valor: 2000000, min: 0, paso: 1 },
      { id: 'diasSegunAntiguedad', etiqueta: 'Antigüedad al 31 de diciembre', tipo: 'select', valor: 14, opciones: [
        { valor: 14, texto: 'Hasta 5 años (14 días)' },
        { valor: 21, texto: 'Más de 5 y hasta 10 años (21 días)' },
        { valor: 28, texto: 'Más de 10 y hasta 20 años (28 días)' },
        { valor: 35, texto: 'Más de 20 años (35 días)' },
      ] },
      { id: 'cumpleMinimo', etiqueta: 'Trabajé al menos la mitad de los días hábiles del año', tipo: 'checkbox', valor: true },
      { id: 'diasTrabajados', etiqueta: 'Días efectivamente trabajados', tipo: 'number', valor: 100, min: 0, max: 183, paso: 1, ayuda: 'Solo se usa si no llegaste a la mitad de los días hábiles.' },
    ],
    secciones: [
      {
        titulo: 'Cuántos días de vacaciones te corresponden',
        parrafos: [
          'Son días corridos según la antigüedad que tengas al 31 de diciembre: 14 hasta 5 años, 21 con más de 5 y hasta 10, 28 con más de 10 y hasta 20, y 35 con más de 20.',
          'Para acceder al plazo completo hay que haber trabajado al menos la mitad de los días hábiles del año. Si no, corresponde un día de descanso por cada 20 días de trabajo efectivo.',
        ],
      },
      {
        titulo: 'Cómo se calcula el pago y el plus vacacional',
        parrafos: [
          'Con sueldo mensual, cada día de vacaciones vale el sueldo dividido 25. El plus vacacional es la diferencia con el valor de esos mismos días calculados sobre 30.',
          'Ejemplo: con $ 1.500.000 y 14 días, las vacaciones son $ 840.000; el sueldo normal por esos días sería $ 700.000 y el plus, $ 140.000.',
          'El resultado es bruto y supone un sueldo fijo. No contempla comisiones u otros conceptos variables, pago por día o por hora, mejoras de convenio colectivo ni la indemnización por vacaciones no gozadas. Tu recibo puede usar otro criterio para descontar los días del mes.',
          'No estima el neto: los aportes y su tope se aplican sobre toda la remuneración del mes, no solo sobre las vacaciones.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'InfoLEG: Ley de Contrato de Trabajo, arts. 150 a 157', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm' },
      { nombre: 'Argentina.gob.ar: Ley 27.802, art. 41', url: 'https://www.argentina.gob.ar/normativa/nacional/norma-423680/texto' },
    ],
    faqs: [
      { pregunta: '¿Cuándo se pueden tomar las vacaciones?', respuesta: 'El empleador debe otorgarlas entre el 1 de octubre y el 30 de abril del año siguiente, aunque las partes pueden acordar otro período. La fecha se avisa por escrito con al menos 30 días de anticipación, salvo que el convenio fije otro sistema.' },
      { pregunta: '¿Se pueden fraccionar las vacaciones?', respuesta: 'Sí, siempre que cada tramo tenga al menos 7 días.' },
      { pregunta: '¿Cuándo se cobran?', respuesta: 'La retribución de las vacaciones se paga al inicio del período de descanso.' },
      { pregunta: '¿Puedo cobrarlas en lugar de tomarlas?', respuesta: 'No. Las vacaciones no se compensan en dinero. La excepción es la extinción del contrato, en la que se paga una indemnización proporcional al tiempo trabajado en el año.' },
      { pregunta: '¿Qué día empiezan las vacaciones?', respuesta: 'Comienzan un lunes, o el siguiente día hábil si es feriado. Si trabajás en días inhábiles, empiezan al día siguiente de tu descanso semanal, o el siguiente hábil si es feriado.' },
    ],
  },
  {
    slug: 'uruguay-licencia-salario-vacacional',
    pais: 'UY',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de licencia y salario vacacional (Uruguay)',
    tituloSeo: 'Salario vacacional y licencia Uruguay 2026',
    descripcion: 'Calculá tus días de licencia y tu salario vacacional en Uruguay, con antigüedad, año incompleto y el IRPF estimado.',
    vigencia: '2026 (BPC $ 6.864)',
    campos: [
      { id: 'salarioNominal', etiqueta: 'Sueldo nominal mensual (UYU)', ayuda: 'Para trabajadores mensuales con sueldo fijo.', tipo: 'number', valor: 80000, min: 0, paso: 1 },
      { id: 'aniosAntiguedad', etiqueta: 'Años de antigüedad', ayuda: 'Cumplidos en el año que generó la licencia.', tipo: 'number', valor: 0, min: 0, max: 60, paso: 1 },
      { id: 'mesesTrabajados', etiqueta: 'Meses trabajados en el año que generó la licencia', tipo: 'number', valor: 12, min: 0, max: 12, paso: 1 },
      { id: 'diasATomar', etiqueta: 'Días de licencia que vas a tomar', ayuda: 'Dejá 0 para calcular todos los que te corresponden.', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'hijos', etiqueta: 'Hijos menores a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeDeduccionHijos', etiqueta: 'Deducción por hijos que te corresponde', tipo: 'select', valor: 100, opciones: reparto },
      { id: 'conyugeACargo', etiqueta: 'Tengo cónyuge o concubino a cargo (sin cobertura SNIS propia)', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cuántos días de licencia corresponden',
        parrafos: [
          'En la actividad privada son 20 días al año como mínimo. Si no trabajaste todos los meses, se calculan 1,66 días por mes trabajado.',
          'Por antigüedad en la misma empresa se suma 1 día al quinto año, 2 al octavo, 3 al duodécimo y así cada cuatro años.',
          'La licencia generada en un año se goza en el siguiente. Los feriados no se computan, salvo que un convenio colectivo disponga otra cosa.',
        ],
      },
      {
        titulo: 'Cómo se calcula el salario vacacional',
        parrafos: [
          'Es como mínimo el 100 % del jornal líquido de vacaciones: tu sueldo con los descuentos, dividido entre 30 y multiplicado por los días de licencia.',
          'Se cobra además del sueldo de los días de licencia y no lleva aportes a la seguridad social.',
          'Sí paga IRPF, por separado de tus otros ingresos, con tu tasa marginal más alta. Si tus otros ingresos no generan impuesto, la tasa es cero. La retención de tu recibo puede diferir de esta estimación y se corrige en el ajuste anual.',
        ],
      },
      {
        titulo: 'Qué no contempla',
        parrafos: [
          'No calcula jornaleros, sueldos variables, construcción, porcentajes mejorados por convenio, otros ingresos, la opción de núcleo familiar ni el egreso de la empresa.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'IMPO: Ley 12.590, licencias anuales', url: 'https://www.impo.com.uy/bases/leyes/12590-1958' },
      { nombre: 'MTSS: preguntas frecuentes laborales', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/preguntas-frecuentes/materia-laboral' },
      { nombre: 'MTSS: régimen de licencia', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/regimen-licencia' },
      { nombre: 'IMPO: Decreto 615/989, salario vacacional', url: 'https://www.impo.com.uy/bases/decretos/615-1989' },
      { nombre: 'IMPO: Decreto 148/007, art. 55 bis', url: 'https://www.impo.com.uy/bases/decretos/148-2007/55_BIS' },
      { nombre: 'DGI: IRPF para trabajadores dependientes', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-dependientes' },
      { nombre: 'BPS: Comunicado 21/2026, ajuste anual de IRPF', url: 'https://www.bps.gub.uy/bps/file/24904/1/2026---comunicado-21---ajuste-anual-irpf-2026-trabajadores-dependientes.pdf' },
    ],
    faqs: [
      { pregunta: '¿Cuándo se paga el salario vacacional?', respuesta: 'Antes del inicio de la licencia. Si la licencia se fracciona, se paga en proporción a los días de cada período.' },
      { pregunta: '¿El salario vacacional tiene descuentos?', respuesta: 'No lleva aportes a la seguridad social, pero sí paga IRPF cuando tus otros ingresos del trabajo generan impuesto.' },
      { pregunta: '¿Puedo cobrar la licencia sin tomarla?', respuesta: 'No. La licencia es irrenunciable y no se puede cambiar por dinero mientras sigue la relación laboral. Si te vas de la empresa, se paga la licencia no gozada.' },
      { pregunta: '¿Se puede fraccionar la licencia?', respuesta: 'Como regla se toma en un período continuo. Un convenio colectivo aprobado puede dividirla en dos, sin que ninguno tenga menos de 10 días. Los trabajadores rurales tienen reglas propias.' },
    ],
  },
  {
    slug: 'espana-hipoteca',
    pais: 'ES',
    categoria: 'Ahorro e Inversión',
    titulo: 'Cuota de hipoteca (sistema francés)',
    tituloSeo: 'Calculadora de hipoteca España: cuota mensual',
    descripcion: 'Calcula la cuota de tu hipoteca con el sistema francés, a tipo fijo o variable (euríbor + diferencial): intereses totales y capital pendiente.',
    vigencia: '2026 (euríbor a 12 meses de noviembre: 3,314 %)',
    campos: [
      { id: 'importe', etiqueta: 'Importe del préstamo (EUR)', tipo: 'number', valor: 150000, min: 1000, max: 100000000, paso: 1 },
      { id: 'anios', etiqueta: 'Plazo (años)', tipo: 'number', valor: 25, min: 1, max: 50, paso: 1 },
      { id: 'tipoInteres', etiqueta: 'Tipo de interés', tipo: 'select', valor: 1, opciones: [{ valor: 1, texto: 'Fijo' }, { valor: 2, texto: 'Variable (euríbor + diferencial)' }] },
      { id: 'tin', etiqueta: 'TIN anual (%), si es fijo', ayuda: 'El de tu oferta. El valor inicial es solo un ejemplo.', tipo: 'number', valor: 3, min: 0, max: 30, paso: 0.001 },
      { id: 'euribor', etiqueta: 'Euríbor (%), si es variable', ayuda: 'A 12 meses, noviembre de 2026. Cámbialo por el de tu revisión.', tipo: 'number', valor: 3.314, min: -5, max: 20, paso: 0.001 },
      { id: 'diferencial', etiqueta: 'Diferencial (%), si es variable', ayuda: 'El de tu oferta. El valor inicial es solo un ejemplo.', tipo: 'number', valor: 0.75, min: 0, max: 10, paso: 0.001 },
    ],
    secciones: [
      {
        titulo: 'Cómo funciona el sistema francés',
        parrafos: [
          'La cuota mensual es constante mientras no cambie el tipo de interés. Se calcula como C · i / (1 − (1 + i)^−n), donde C es el capital, i el TIN anual dividido entre 12 y n el número de meses.',
          'Al principio gran parte de la cuota son intereses y poca amortización. Con cada pago baja el capital pendiente, así que los intereses disminuyen y la amortización crece.',
        ],
      },
      {
        titulo: 'Tipo fijo y tipo variable',
        parrafos: [
          'En la hipoteca fija el interés no cambia. En la variable se revisa cada cierto tiempo, normalmente sumando un diferencial al euríbor, y la cuota se recalcula con el capital y el plazo que quedan.',
          'Para la variable, el resultado supone que el euríbor se mantiene durante toda la vida del préstamo. Es una fotografía de la cuota actual, no una previsión.',
        ],
      },
      {
        titulo: 'Qué no incluye esta estimación',
        parrafos: [
          'No incluye seguros, comisiones, productos vinculados, tasación, impuestos ni gastos de la compraventa, por lo que no calcula la TAE. Tampoco contempla carencias, tramos mixtos ni amortizaciones anticipadas.',
          'Los totales se calculan sin redondear cada cuota. El cuadro de tu banco puede diferir en céntimos o por el cómputo de días.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Banco de España, tipos de referencia de noviembre de 2026', url: 'https://www.boe.es/boe/dias/2026/12/02/pdfs/BOE-A-2026-25354.pdf' },
      { nombre: 'BOE: Ley 5/2019, de contratos de crédito inmobiliario', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814' },
    ],
    faqs: [
      { pregunta: '¿Cuánto pago al mes por una hipoteca de 150.000 € a 25 años?', respuesta: 'Con un TIN fijo del 3 % la cuota es de 711,32 € al mes y los intereses totales suman 63.395,09 €. Con otro tipo de interés el resultado cambia.' },
      { pregunta: '¿Cuánto me pueden cobrar por amortizar antes de tiempo?', respuesta: 'La Ley 5/2019 limita la comisión sobre el capital reembolsado. En tipo fijo: hasta 2 % en los 10 primeros años y 1,5 % después. En variable, según el contrato: hasta 0,25 % los 3 primeros años o hasta 0,15 % los 5 primeros. Solo se cobra si está pactada y no puede superar la pérdida financiera del banco. Los contratos anteriores al 16 de junio de 2019 pueden tener otras condiciones.' },
      { pregunta: '¿Puede ser negativo el interés de una hipoteca variable?', respuesta: 'No. En los préstamos a tipo variable regulados por la Ley 5/2019 el interés no puede ser negativo, y tampoco se puede pactar un suelo.' },
      { pregunta: '¿Qué interés de demora se aplica si no pago?', respuesta: 'En préstamos a personas físicas garantizados con hipoteca sobre un inmueble residencial, el interés del préstamo más 3 puntos, solo sobre el principal vencido y pendiente.' },
    ],
  },
  {
    slug: 'mexico-iva',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de IVA: 16 % y 8 % fronterizo (México)',
    tituloSeo: 'Calculadora de IVA México 2027: 16 % y 8 % frontera',
    descripcion: 'Agrega o desglosa el IVA en México con la tasa general de 16 % o la de 8 % de la región fronteriza norte y sur.',
    vigencia: '2026 y 2027 (estímulo de 8 % hasta el 31/12/2027)',
    campos: [
      { id: 'importe', etiqueta: 'Importe (MXN)', tipo: 'number', valor: 1000, min: 0, paso: 0.01 },
      { id: 'tasa', etiqueta: 'Tasa de IVA', tipo: 'select', valor: 16, opciones: [
        { valor: 16, texto: '16 % (general)' },
        { valor: 8, texto: '8 % (estímulo región fronteriza)' },
      ] },
      { id: 'incluyeIva', etiqueta: 'El importe ya incluye IVA', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo agregar o desglosar el IVA',
        parrafos: [
          'Para agregarlo, multiplica el precio sin impuesto por 0.16 (o 0.08) y súmalo. Con $ 1,000 al 16 %, el IVA es de $ 160 y el total de $ 1,160.',
          'Para desglosarlo de un precio que ya lo incluye, divide entre 1.16 (o 1.08). Con $ 100 al 16 %, el precio sin IVA es de $ 86.21 y el impuesto de $ 13.79. No sirve restar el 16 % al total.',
        ],
      },
      {
        titulo: 'Cuándo aplica el 8 % en la frontera',
        parrafos: [
          'Es un estímulo fiscal para la venta de bienes, los servicios independientes y el arrendamiento en locales o establecimientos de la región fronteriza norte o sur. Está vigente hasta el 31 de diciembre de 2027.',
          'La entrega del bien o la prestación del servicio debe ocurrir en la región, y quien cobra debe cumplir los requisitos, entre ellos presentar un aviso ante el SAT en el plazo señalado.',
          'La región comprende solo ciertos municipios: en el norte, de Baja California, Sonora, Chihuahua, Coahuila, Nuevo León y Tamaulipas; en el sur, de Quintana Roo, Chiapas, Campeche y Tabasco. Consulta la lista en cada decreto.',
          'No aplica, entre otros casos, a las importaciones, la venta de inmuebles o de bienes intangibles ni a los contenidos o servicios digitales previstos en los decretos. Hay más exclusiones según la región y el contribuyente.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No determina si tu operación está gravada a tasa 0 % o exenta, ni calcula retenciones, IEPS, IVA acreditable o la declaración mensual. Redondea a centavos sobre el importe total; una factura con varios conceptos puede diferir en centavos.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'Decreto de estímulos fiscales región fronteriza norte', url: 'https://sidof.segob.gob.mx/notas/docFuente/5547485' },
      { nombre: 'Decreto de estímulos fiscales región fronteriza sur', url: 'https://sidof.segob.gob.mx/notas/docFuente/5609182' },
      { nombre: 'DOF 28/12/2026: prórroga de los estímulos hasta 2027', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5809123&fecha=28/12/2026' },
    ],
    faqs: [
      { pregunta: '¿Cuál es la tasa de IVA en México?', respuesta: 'La tasa general es de 16 %. Algunos bienes y servicios tienen tasa 0 % o están exentos, y en la región fronteriza puede aplicarse un estímulo que deja la tasa en 8 %.' },
      { pregunta: '¿Hasta cuándo está vigente el IVA de 8 % en la frontera?', respuesta: 'Hasta el 31 de diciembre de 2027, según el decreto publicado en el DOF el 28 de diciembre de 2026.' },
      { pregunta: '¿Basta con estar en un municipio fronterizo para cobrar 8 %?', respuesta: 'No. Hay que cumplir los requisitos del decreto, como entregar el bien o prestar el servicio en la región y presentar el aviso ante el SAT, y no caer en sus exclusiones.' },
      { pregunta: '¿Cómo saco el IVA de un total?', respuesta: 'Divide el total entre 1.16 para obtener el precio sin IVA y réstalo del total. Con la tasa fronteriza, divide entre 1.08.' },
    ],
  },
  {
    slug: 'argentina-monotributo',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Categoría y cuota de Monotributo (Argentina)',
    tituloSeo: 'Monotributo Argentina: calculá tu categoría y cuota',
    descripcion: 'Calculá tu categoría de Monotributo y la cuota mensual según ingresos, local, energía y alquileres, con los valores de ARCA desde agosto de 2026.',
    vigencia: 'desde el 01/08/2026 (ARCA)',
    campos: [
      { id: 'actividad', etiqueta: 'Actividad', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'Servicios o locaciones' },
        { valor: 2, texto: 'Venta de cosas muebles' },
      ] },
      { id: 'condicion', etiqueta: 'Tu situación previsional', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'Aporto jubilación y obra social por el Monotributo' },
        { valor: 2, texto: 'Ya aporto por otro régimen (ej. relación de dependencia)' },
        { valor: 3, texto: 'Jubilado/a (sin aporte de obra social)' },
      ] },
      { id: 'ingresos', etiqueta: 'Ingresos brutos de los últimos 12 meses (ARS)', tipo: 'number', valor: 20000000, min: 0, paso: 0.01 },
      { id: 'superficie', etiqueta: 'Superficie afectada a la actividad (m²)', tipo: 'number', valor: 0, min: 0, paso: 1, ayuda: 'Poné 0 si no tenés local.' },
      { id: 'energia', etiqueta: 'Energía eléctrica consumida en 12 meses (kWh)', tipo: 'number', valor: 0, min: 0, paso: 1 },
      { id: 'alquileres', etiqueta: 'Alquileres devengados en 12 meses (ARS)', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'precioUnitario', etiqueta: 'Mayor precio unitario de venta (ARS)', tipo: 'number', valor: 0, min: 0, paso: 0.01, ayuda: 'Solo se evalúa si vendés cosas muebles.' },
      { id: 'adherentes', etiqueta: 'Adherentes a tu obra social', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'localidadChica', etiqueta: 'Mi ciudad tiene hasta 40.000 habitantes (no contar superficie)', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo se determina tu categoría',
        parrafos: [
          'Las categorías van de la A a la K. Se miran los ingresos brutos de los últimos 12 meses, la superficie del local, la energía eléctrica consumida y los alquileres. Te corresponde la categoría más alta que exija cualquiera de esos parámetros.',
          'En ciudades de hasta 40.000 habitantes la superficie no se considera, salvo en las zonas, regiones o actividades que determine ARCA.',
        ],
      },
      {
        titulo: 'Qué incluye la cuota mensual',
        parrafos: [
          'La cuota suma el impuesto integrado, el aporte al SIPA y el aporte de obra social. Cada adherente agrega otro aporte de obra social del mismo importe.',
          'Quien ya aporta por otro régimen paga solo el impuesto integrado. Las personas jubiladas no pagan obra social; si se jubilaron por las leyes 18.037 o 18.038 (hasta junio de 1994), tampoco el aporte al SIPA, caso que esta calculadora no contempla.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No contempla trabajadores independientes promovidos, efectores sociales, cooperativas, actividades primarias, locadores de bienes, sucesiones indivisas ni menores de 18 años. Tampoco incluye Ingresos Brutos provinciales ni tasas municipales.',
          'Es una estimación: hay actividades en las que no se computan la superficie o la energía, y existen otras causales de exclusión. Confirmá tu situación en ARCA.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'ARCA: montos y categorías vigentes del Monotributo', url: 'https://www.arca.gob.ar/monotributo/categorias.asp' },
      { nombre: 'ARCA: parámetros de las categorías', url: 'https://arca.gob.ar/monotributo/ayuda/parametros.asp' },
      { nombre: 'ARCA: recategorización', url: 'https://arca.gob.ar/monotributo/ayuda/recategorizacion.asp' },
      { nombre: 'ARCA: exclusión del Monotributo', url: 'https://arca.gob.ar/monotributo/ayuda/exclusion.asp' },
    ],
    faqs: [
      { pregunta: '¿Cuándo tengo que recategorizarme?', respuesta: 'La recategorización se evalúa dos veces por año, en febrero y en agosto, mirando los últimos 12 meses de actividad. Corresponde hacerla si tus parámetros cambiaron de categoría.' },
      { pregunta: '¿Cuál es el máximo de facturación del Monotributo?', respuesta: 'Desde el 1 de agosto de 2026, el tope de la categoría K es de $ 126.610.838,75 de ingresos brutos anuales, tanto para servicios como para venta de cosas muebles.' },
      { pregunta: '¿Cuánto se paga en la categoría A?', respuesta: 'Desde agosto de 2026, $ 49.527,18 por mes con todos los aportes. Si ya aportás por otro régimen, solo el impuesto integrado: $ 5.585,77.' },
      { pregunta: '¿Qué pasa si supero los topes?', respuesta: 'Quedás excluido del Monotributo y tenés que pasar al régimen general. No se puede volver a ingresar hasta que pasen 3 años calendario desde la exclusión.' },
    ],
  },
  {
    slug: 'argentina-iva',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de IVA: 21 %, 10,5 % y 27 % (Argentina)',
    tituloSeo: 'Calculadora de IVA Argentina: 21 %, 10,5 % y 27 %',
    descripcion: 'Sumá o discriminá el IVA en Argentina con la alícuota general de 21 %, la reducida de 10,5 % o la incrementada de 27 %.',
    vigencia: '2026 (Ley 23.349, texto verificado el 30/12/2026)',
    campos: [
      { id: 'importe', etiqueta: 'Importe (ARS)', tipo: 'number', valor: 1000, min: 0, paso: 0.01 },
      { id: 'tasa', etiqueta: 'Alícuota de IVA', tipo: 'select', valor: 21, opciones: [
        { valor: 21, texto: '21 % (general)' },
        { valor: 10.5, texto: '10,5 % (reducida)' },
        { valor: 27, texto: '27 % (incrementada)' },
      ] },
      { id: 'incluyeIva', etiqueta: 'El importe ya incluye IVA', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo sumar o discriminar el IVA',
        parrafos: [
          'Para sumarlo, multiplicá el precio neto por 0,21 (o 0,105 o 0,27) y agregá el resultado. Sobre $ 1.000 al 21 %, el IVA es de $ 210 y el precio final de $ 1.210.',
          'Para discriminarlo de un precio final, dividí por 1,21 (o 1,105 o 1,27). De $ 100 con IVA al 21 %, el neto es $ 82,64 y el impuesto $ 17,36. No sirve restar el 21 % al total.',
        ],
      },
      {
        titulo: 'Cuándo se aplica cada alícuota',
        parrafos: [
          'El 21 % es la alícuota general.',
          'El 27 % alcanza a las telecomunicaciones y a la provisión de gas, electricidad y agua regulada por medidor, además de cloacas y desagües, cuando se prestan fuera de domicilios destinados exclusivamente a vivienda, casas de recreo o veraneo o terrenos baldíos, y el comprador es responsable inscripto o monotributista.',
          'El 10,5 % se aplica, entre otros casos, a animales vivos y carnes de las especies que enumera la ley, frutas, legumbres y hortalizas frescas, miel a granel, granos, harina de trigo, obras destinadas a vivienda, transporte de pasajeros no exento, ciertos servicios de salud y los bienes de las planillas anexas. Cada caso tiene condiciones: revisá el art. 28.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No determina qué alícuota le corresponde a tu operación ni si está exenta. No incluye otras alícuotas especiales, percepciones, retenciones, impuestos internos, Ingresos Brutos ni la liquidación mensual de IVA.',
          'Redondea a centavos sobre el importe total; una factura con varios ítems puede diferir en centavos.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'InfoLeg: Ley 23.349 de IVA, texto actualizado (arts. 3 y 28)', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/42701/texact.htm' },
      { nombre: 'ARCA: Libro IVA Digital, tabla de alícuotas', url: 'https://arca.gob.ar/libro-iva-digital/documentos/Libro-IVA-Digital-Tablas-del-Sistema.pdf' },
    ],
    faqs: [
      { pregunta: '¿Cuánto es el IVA en Argentina?', respuesta: 'La alícuota general es de 21 %. La ley prevé además una reducida de 10,5 % y una incrementada de 27 % para operaciones específicas, y también hay exenciones.' },
      { pregunta: '¿Cómo saco el IVA de un precio final?', respuesta: 'Dividí el total por 1,21 para obtener el neto y restalo del total. Con 10,5 % dividí por 1,105, y con 27 %, por 1,27.' },
      { pregunta: '¿Por qué mi factura de luz o gas tiene 27 % de IVA?', respuesta: 'Porque el servicio está regulado por medidor, se presta fuera de una vivienda y el usuario es responsable inscripto o monotributista, por ejemplo en un local comercial.' },
      { pregunta: '¿Hay un monto a partir del cual cambia la alícuota?', respuesta: 'El art. 28 no fija un tope de importe para pasar de una alícuota a otra: depende del tipo de bien o servicio y, en algunos casos, de quién compra.' },
    ],
  },
  {
    slug: 'uruguay-iva',
    pais: 'UY',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de IVA: 22 % y tasa mínima 10 % (Uruguay)',
    tituloSeo: 'Calculadora de IVA Uruguay: 22 % y 10 %',
    descripcion: 'Agrega o desglosa el IVA en Uruguay con la tasa básica del 22 % o la tasa mínima del 10 %.',
    vigencia: '2027 (revisado el 02/01/2027)',
    campos: [
      { id: 'importe', etiqueta: 'Importe (UYU)', tipo: 'number', valor: 1000, min: 0, paso: 0.01 },
      { id: 'tasa', etiqueta: 'Tasa de IVA', tipo: 'select', valor: 22, opciones: [
        { valor: 22, texto: '22 % (básica)' },
        { valor: 10, texto: '10 % (mínima)' },
      ] },
      { id: 'incluyeIva', etiqueta: 'El importe ya incluye IVA', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo agregar o desglosar el IVA',
        parrafos: [
          'Para agregarlo, multiplica el precio sin IVA por 0,22 (o 0,10) y suma el resultado. Con $ 1.000 a la tasa básica, el IVA es de $ 220 y el total de $ 1.220.',
          'Para desglosarlo de un precio que ya lo incluye, divide entre 1,22 (o 1,10). Con $ 1.220 a la tasa básica, el precio sin IVA es de $ 1.000. No sirve restar el 22 % al total.',
        ],
      },
      {
        titulo: 'Qué tasa corresponde',
        parrafos: [
          'La tasa básica del 22 % es la regla general: se aplica a lo que no está exonerado ni incluido en la tasa mínima.',
          'La tasa mínima del 10 % alcanza, entre otros, a algunos alimentos básicos (como el pan blanco común, la carne y el pescado frescos), los medicamentos, el hospedaje en hoteles, los servicios de salud prestados fuera de la relación de dependencia y el gasoil.',
          'Cada caso tiene condiciones y excepciones: revisa los artículos 36 y 38 (exoneraciones) del Título 10 del Texto Ordenado de la DGI.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No aplica rebajas de IVA por el medio de pago ni otros beneficios, y no calcula exoneraciones, retenciones, percepciones ni la liquidación del impuesto (IVA ventas menos IVA compras).',
          'Redondea a centésimos sobre el importe total; una factura con varios conceptos puede diferir en algún centésimo.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'IMPO: Título 10 del T.O. DGI 2023, art. 34 (tasas)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'IMPO: Título 10 del T.O. DGI 2023, art. 36 (tasa mínima)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/36_T10' },
      { nombre: 'DGI: bienes y servicios gravados a la tasa básica del 22 %', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/son-bienes-servicios-gravados-tasa-basica-del-22' },
    ],
    faqs: [
      { pregunta: '¿Cuánto es el IVA en Uruguay?', respuesta: 'La tasa básica es del 22 % y la tasa mínima del 10 %. Además, algunos bienes y servicios están exonerados.' },
      { pregunta: '¿Cómo calculo el precio sin IVA?', respuesta: 'Divide el precio final entre 1,22 si lleva la tasa básica o entre 1,10 si lleva la tasa mínima.' },
      { pregunta: '¿Qué productos pagan el 10 %?', respuesta: 'Entre otros, algunos alimentos básicos, los medicamentos, el hospedaje en hoteles, ciertos servicios de salud y el gasoil. La lista completa y sus condiciones están en el artículo 36 del Título 10.' },
      { pregunta: '¿La calculadora incluye la rebaja por pagar con tarjeta?', respuesta: 'No. Calcula el IVA a la tasa del 22 % o del 10 %, sin rebajas por medio de pago.' },
    ],
  },
  {
    slug: 'espana-iva',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de IVA: 21 %, 10 % y 4 % (España)',
    tituloSeo: 'Calculadora de IVA España: 21 %, 10 % y 4 %',
    descripcion: 'Añade o desglosa el IVA en España con el tipo general del 21 %, el reducido del 10 % o el superreducido del 4 %.',
    vigencia: '2026 (revisado el 30/12/2026)',
    campos: [
      { id: 'importe', etiqueta: 'Importe (EUR)', tipo: 'number', valor: 100, min: 0, paso: 0.01 },
      { id: 'tipo', etiqueta: 'Tipo de IVA', tipo: 'select', valor: 21, opciones: [
        { valor: 21, texto: '21 % (general)' },
        { valor: 10, texto: '10 % (reducido)' },
        { valor: 4, texto: '4 % (superreducido)' },
      ] },
      { id: 'incluyeIva', etiqueta: 'El importe ya incluye IVA', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo añadir o desglosar el IVA',
        parrafos: [
          'Para añadirlo, multiplica la base imponible por 0,21 (0,10 o 0,04) y suma el resultado. Con 100 € al 21 %, la cuota es de 21 € y el total de 121 €.',
          'Para desglosarlo de un precio que ya lo incluye, divide entre 1,21 (1,10 o 1,04). Con 100 € al 21 %, la base es de 82,64 € y la cuota de 17,36 €. No sirve restar el 21 % al total.',
        ],
      },
      {
        titulo: 'Qué tipo de IVA corresponde',
        parrafos: [
          'El 21 % es el tipo general: se aplica a todo lo que la ley no incluye en un tipo reducido ni declara exento.',
          'El 10 % alcanza, entre otros, a la mayoría de los alimentos, el agua, el transporte de viajeros, la hostelería y los restaurantes, y la venta de viviendas nuevas. Las bebidas alcohólicas y los refrescos, zumos y gaseosas con azúcares o edulcorantes añadidos tributan al 21 %.',
          'El 4 % se aplica, entre otros, al pan común, la leche, los quesos, los huevos, las frutas, verduras, legumbres y cereales naturales, los aceites de oliva, los libros y periódicos que no sean fundamentalmente publicidad y los medicamentos de uso humano.',
          'Cada categoría tiene condiciones y excepciones: comprueba los artículos 90 y 91 de la Ley del IVA.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No sirve para Canarias, Ceuta ni Melilla, donde no se aplica el IVA. Tampoco calcula el recargo de equivalencia, retenciones de IRPF, el tipo del 0 %, exenciones, tipos temporales ni la liquidación del modelo 303.',
          'Redondea a céntimos sobre el importe total; una factura con varios conceptos puede diferir en algún céntimo.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Ley 37/1992 del IVA, arts. 3, 90 y 91', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740' },
      { nombre: 'Agencia Tributaria: tipos impositivos en el IVA 2026', url: 'https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf' },
    ],
    faqs: [
      { pregunta: '¿Cuáles son los tipos de IVA en España?', respuesta: 'El general del 21 %, el reducido del 10 % y el superreducido del 4 %. La ley prevé además un 0 % para ciertos donativos a entidades sin fines lucrativos, así como operaciones exentas.' },
      { pregunta: '¿Cómo calculo el precio sin IVA?', respuesta: 'Divide el precio final entre 1,21 si lleva el 21 %, entre 1,10 si lleva el 10 % o entre 1,04 si lleva el 4 %.' },
      { pregunta: '¿Qué IVA llevan los alimentos?', respuesta: 'En general, el 10 %. Los básicos, como el pan común, la leche, los huevos, la fruta, la verdura o el aceite de oliva, llevan el 4 %. Las bebidas alcohólicas y los refrescos azucarados o edulcorados, el 21 %.' },
      { pregunta: '¿Se paga IVA en Canarias, Ceuta y Melilla?', respuesta: 'No. Quedan fuera del territorio de aplicación del IVA y tienen su propia imposición indirecta: el IGIC en Canarias y el IPSI en Ceuta y Melilla.' },
    ],
  },
  {
    slug: 'espana-cuota-autonomos',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Cuota de autónomos por ingresos reales (España)',
    tituloSeo: 'Cuota de autónomos 2027 por ingresos reales',
    descripcion: 'Calcula tu cuota de autónomos 2027 según tus ingresos y gastos: tramo, base mínima y máxima y cuota mensual con el tipo del 31,60 %.',
    vigencia: '2027 (revisado el 01/01/2027)',
    campos: [
      { id: 'ingresos', etiqueta: 'Ingresos del año sin IVA (EUR)', tipo: 'number', valor: 30000, min: 0, paso: 0.01 },
      { id: 'gastos', etiqueta: 'Gastos deducibles del año, sin la cuota de autónomos (EUR)', tipo: 'number', valor: 6000, min: 0, paso: 0.01 },
      { id: 'meses', etiqueta: 'Meses de alta en el año', tipo: 'number', valor: 12, min: 1, max: 12, paso: 1, ayuda: 'Los ingresos y gastos deben ser los de esos meses.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el rendimiento neto',
        parrafos: [
          'A los ingresos se restan los gastos deducibles, sin descontar la cuota de autónomos. Sobre el resultado se aplica una deducción del 7 % por gastos genéricos y se divide entre los meses de alta.',
          'Ejemplo: 30.000 € de ingresos y 6.000 € de gastos dan 24.000 €. Menos el 7 % son 22.320 €, es decir, 1.860 € al mes: tramo general 5, con una cuota mínima de 382,09 €.',
        ],
      },
      {
        titulo: 'Tramos y tipos en 2027',
        parrafos: [
          'En 2027 se mantienen las tablas de 2025: tres tramos reducidos y doce generales. La base máxima de los tramos generales 11 y 12 sube a 5.341,20 €.',
          'El tipo total es del 31,60 %: 28,30 % de contingencias comunes, 1,30 % de profesionales, 0,90 % de cese de actividad, 0,10 % de formación profesional y 1 % del Mecanismo de Equidad Intergeneracional (MEI).',
          'A 1 de enero de 2027 la orden de cotización del año aún estaba en fase de proyecto. Se usan los tipos de la Orden de 2026, que el proyecto mantiene, y el MEI que fija la ley para 2027.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'Es para autónomos personas físicas en estimación directa. No cubre autónomos societarios, familiares colaboradores, estimación objetiva (módulos), pluriactividad, tarifa plana ni otras bonificaciones o reducciones.',
          'El importe cargado por la Seguridad Social puede diferir en algún céntimo por el redondeo de cada concepto.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Real Decreto-ley 46/2026 (cotización 2027)', url: 'https://www.boe.es/eli/es/rdl/2026/12/15/46' },
      { nombre: 'BOE: convalidación del Real Decreto-ley 46/2026', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-27038' },
      { nombre: 'BOE: Real Decreto-ley 13/2022 (tramos y bases)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482' },
      { nombre: 'BOE: Ley General de la Seguridad Social, art. 308 y disposición transitoria 43.ª', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724' },
      { nombre: 'BOE: Orden PJC/297/2026 (tipos de cotización)', url: 'https://www.boe.es/eli/es/o/2026/03/30/pjc297/dof/spa/pdf' },
      { nombre: 'Seguridad Social: Boletín de Noticias RED 17/2026', url: 'https://www.seg-social.es/wps/wcm/connect/wss/1b455b3f-ad15-4c95-b583-814e80df4101/BNR_17_2026.pdf?MOD=AJPERES' },
    ],
    faqs: [
      { pregunta: '¿Cuál es la cuota mínima de autónomos en 2027?', respuesta: 'Sin bonificaciones, 206,53 € al mes en el primer tramo reducido (rendimientos de hasta 670 € mensuales). En el primer tramo general es de 300,51 €.' },
      { pregunta: '¿Debo incluir el IVA en los ingresos?', respuesta: 'No. Introduce los ingresos y los gastos sin el IVA que repercutes o te deduces.' },
      { pregunta: '¿Qué pasa si mis ingresos reales son distintos de los previstos?', respuesta: 'La cuota que pagas es provisional. Cuando Hacienda comunica tus rendimientos, la Seguridad Social regulariza las bases y las cuotas del año.' },
      { pregunta: '¿Puedo cotizar por más de la base mínima?', respuesta: 'Sí, puedes elegir una base entre la mínima y la máxima de tu tramo. Una base mayor supone una cuota más alta.' },
      { pregunta: '¿La calculadora aplica la tarifa plana?', respuesta: 'No. Para 2027 la cuota reducida del artículo 38 ter del Estatuto del trabajo autónomo es de 80 €, con requisitos propios. Consulta en la Seguridad Social si te corresponde.' },
    ],
  },
  {
    slug: 'mexico-horas-extras',
    pais: 'MX',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de horas extras dobles y triples (México)',
    tituloSeo: 'Horas extras dobles y triples México 2027: calculadora',
    descripcion: 'Calcula cuánto te pagan por horas extra dobles y triples en México y qué parte queda exenta de ISR, con las reglas de 2026 y 2027.',
    vigencia: '2026 y 2027 (UMA $ 117.31 hasta el 31/01/2027)',
    campos: [
      { id: 'salarioMensual', etiqueta: 'Salario mensual por cuota diaria (MXN)', ayuda: 'Salario diario × 30.', tipo: 'number', valor: 15000, min: 0, paso: 0.01 },
      { id: 'horasJornada', etiqueta: 'Horas de tu jornada diaria', ayuda: 'Normalmente 8 (diurna), 7 (nocturna) o 7.5 (mixta).', tipo: 'number', valor: 8, min: 1, max: 12, paso: 0.01 },
      { id: 'horasExtra', etiqueta: 'Horas extra en la semana', ayuda: 'Máximo legal: 13 (9 dobles y 4 triples).', tipo: 'number', valor: 10, min: 0, max: 13, paso: 0.5 },
      { id: 'esSalarioMinimo', etiqueta: 'Gano el salario mínimo', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cuándo se pagan dobles y cuándo triples',
        parrafos: [
          'En 2026 y 2027, las primeras 9 horas extra de la semana se pagan con un 100 % más que la hora ordinaria, es decir, al doble.',
          'Las horas que superen ese límite, hasta un máximo de 4 más a la semana, se pagan con un 200 % más, es decir, al triple.',
          'El límite de horas dobles subirá a 10 en 2028, 11 en 2029 y 12 en 2030.',
          'Las horas dobles pueden repartirse en hasta 4 horas diarias, en un máximo de 4 días a la semana. La suma de jornada ordinaria y extra no puede pasar de 12 horas al día. La calculadora solo usa el total semanal y no revisa el reparto por día.',
        ],
      },
      {
        titulo: 'Cómo se calcula',
        parrafos: [
          'Salario diario (sueldo mensual entre 30) ÷ horas de tu jornada diaria = valor de la hora ordinaria. Ese valor se multiplica por 2 o por 3.',
          'Con $ 15,000 al mes y jornada de 8 horas, la hora vale $ 62.50. Por 10 horas extra: 9 × $ 125 = $ 1,125 y 1 × $ 187.50, en total $ 1,312.50.',
          'Si tu jornada o las percepciones que integran tu salario son distintas, el resultado puede cambiar. Revisa tu contrato.',
        ],
      },
      {
        titulo: 'Cuánto está exento de ISR',
        parrafos: [
          'Si ganas más que el salario mínimo, está exento el 50 % del pago de las horas extra dentro del límite legal, sin pasar de 5 UMA por semana: $ 586.55 hasta el 31/01/2027.',
          'Si ganas el salario mínimo, las horas extra dentro del límite legal están exentas.',
          'La calculadora trata las horas triples como gravadas en su totalidad. No calcula el ISR que se retiene sobre la parte gravada.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DOF 01/05/2026: reforma a la Ley Federal del Trabajo sobre la jornada laboral', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5786537' },
      { nombre: 'Ley del ISR, art. 93 fracción I', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
      { nombre: 'INEGI: valor de la UMA 2026', url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf' },
      { nombre: 'DOF: decreto de desindexación del salario mínimo', url: 'https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016' },
    ],
    faqs: [
      { pregunta: '¿Estoy obligado a trabajar horas extra triples?', respuesta: 'La ley establece que no estás obligado a trabajar más tiempo del permitido. Si el tiempo extra supera el límite de horas dobles, se paga al triple.' },
      { pregunta: '¿Cuántas horas extra puedo trabajar a la semana en 2027?', respuesta: 'Hasta 9 con pago doble y hasta 4 más con pago triple.' },
      { pregunta: '¿La jornada de 40 horas ya aplica?', respuesta: 'Se aplica de forma gradual: 48 horas semanales en 2026, 46 en 2027, 44 en 2028, 42 en 2029 y 40 en 2030. La reforma no permite reducir el salario.' },
      { pregunta: '¿Las horas extra pagan ISR?', respuesta: 'Una parte puede estar exenta. Si ganas más que el mínimo, es el 50 % de las horas dentro del límite legal, con un tope de 5 UMA por semana.' },
    ],
  },
  {
    slug: 'uruguay-despido-indemnizacion',
    pais: 'UY',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de indemnización por despido (Uruguay)',
    tituloSeo: 'Indemnización por despido Uruguay 2026',
    descripcion: 'Calculá tu indemnización por despido en Uruguay: una mensualidad por año o fracción, con aguinaldo, licencia y salario vacacional, hasta 6.',
    vigencia: '2026 (reglas verificadas el 31/12/2026)',
    campos: [
      { id: 'salarioNominal', etiqueta: 'Sueldo nominal mensual (UYU)', ayuda: 'Para mensuales. Sumá el promedio de horas extra, comisiones y otras partidas salariales habituales.', tipo: 'number', valor: 80000, min: 0, paso: 1 },
      { id: 'anios', etiqueta: 'Años completos de antigüedad', tipo: 'number', valor: 3, min: 0, max: 60, paso: 1 },
      { id: 'meses', etiqueta: 'Meses adicionales', tipo: 'number', valor: 0, min: 0, max: 11, paso: 1 },
      { id: 'dias', etiqueta: 'Días adicionales', tipo: 'number', valor: 0, min: 0, max: 30, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos menores a cargo', ayuda: 'Se usa para estimar tu sueldo líquido y el salario vacacional.', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeDeduccionHijos', etiqueta: 'Deducción por hijos que te corresponde', tipo: 'select', valor: 100, opciones: reparto },
      { id: 'conyugeACargo', etiqueta: 'Tengo cónyuge o concubino a cargo (sin cobertura SNIS propia)', tipo: 'checkbox', valor: false },
      { id: 'incluirSalarioVacacional', etiqueta: 'Incluir el salario vacacional en la base', tipo: 'checkbox', valor: true },
      { id: 'notoriaMalaConducta', etiqueta: 'El despido fue por notoria mala conducta', tipo: 'checkbox', valor: false },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula la indemnización de un mensual',
        parrafos: [
          'Corresponde una remuneración mensual total por cada año o fracción trabajado, con un máximo de 6 mensualidades. No se exige antigüedad mínima.',
          'La mensualidad es más que el sueldo: suma la parte proporcional de aguinaldo (sueldo / 12), de licencia (sueldo / 30 × 1,66 con 20 días, o × 1,75 con 21) y de salario vacacional.',
          'El MTSS señala que un decreto del año 2000 excluye el salario vacacional de la base, pero que la mayoría de la doctrina y la jurisprudencia sí lo computa. Por eso viene incluido y podés desmarcarlo.',
        ],
      },
      {
        titulo: 'Impuestos y descuentos',
        parrafos: [
          'La indemnización no tiene descuento jubilatorio y no paga IRPF hasta el mínimo legal. Lo que se cobre por encima de ese mínimo sí está gravado.',
        ],
      },
      {
        titulo: 'Qué no contempla',
        parrafos: [
          'No calcula jornaleros ni destajistas, ni regímenes especiales (como el despido por embarazo o enfermedad, el servicio doméstico o el trabajo a domicilio). Tampoco los contratos a término, zafrales o a prueba.',
          'Si ya tenés derecho a jubilación, no uses este resultado: el artículo 4 de la Ley 10.489 prevé un máximo de 3 mensualidades en ese caso. Consultá con el MTSS o con un abogado cómo se aplica hoy.',
          'La liquidación por egreso (aguinaldo, licencia no gozada y salario vacacional pendientes) se paga aparte.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'IMPO: Ley 10.489, art. 4', url: 'https://www.impo.com.uy/bases/leyes/10489-1944/4' },
      { nombre: 'MTSS: despido, régimen común', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/despido-regimen-comun' },
      { nombre: 'MTSS: método de cálculo', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/despido-regimen-comun/metodo-calculo' },
      { nombre: 'MTSS: alícuotas en el despido', url: 'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/despido-regimen-comun/ali-cuotas-incidencias-despido' },
      { nombre: 'DGI: indemnización por despido e IRPF', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/indemnizacion-despido-gravada-irpf' },
    ],
    faqs: [
      { pregunta: '¿Cuánto me corresponde por despido en Uruguay?', respuesta: 'Si sos mensual, una mensualidad total por cada año o fracción, hasta 6. Con $ 80.000 nominales, 3 años y sin hijos ni cónyuge a cargo, la estimación es de $ 283.577,34.' },
      { pregunta: '¿Me corresponde si trabajé menos de un año?', respuesta: 'Para los mensuales el MTSS indica que no se exige antigüedad: una fracción de año cuenta como un año. Los contratos a término o a prueba requieren revisar el caso.' },
      { pregunta: '¿Se descuenta IRPF o aportes?', respuesta: 'No tiene descuento jubilatorio y no paga IRPF hasta el mínimo legal.' },
      { pregunta: '¿Y si el despido fue por notoria mala conducta?', respuesta: 'No corresponde indemnización, pero la notoria mala conducta la debe probar el empleador.' },
    ],
  },
  {
    slug: 'argentina-alquiler-icl',
    pais: 'AR',
    categoria: 'Salarios e Impuestos',
    titulo: 'Actualización de alquiler por ICL e IPC (Argentina)',
    tituloSeo: 'Actualizar alquiler por ICL o IPC: calculadora Argentina',
    descripcion: 'Calculá el nuevo valor de tu alquiler en Argentina según la variación del ICL del BCRA o del IPC del INDEC.',
    vigencia: '2026 (índices y normas consultados el 31/12/2026)',
    campos: [
      { id: 'montoActual', etiqueta: 'Alquiler actual (ARS)', tipo: 'number', valor: 500000, min: 0, paso: 0.01 },
      { id: 'indice', etiqueta: 'Índice que indica tu contrato', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'ICL (BCRA)' },
        { valor: 2, texto: 'IPC (INDEC)' },
      ] },
      { id: 'iclInicial', etiqueta: 'ICL en la fecha inicial', tipo: 'number', valor: 29.37, min: 0, paso: 0.01, ayuda: 'Solo si ajustás por ICL. El valor inicial corresponde al 31/12/2025.' },
      { id: 'iclFinal', etiqueta: 'ICL en la fecha de actualización', tipo: 'number', valor: 38.71, min: 0, paso: 0.01, ayuda: 'Solo si ajustás por ICL. El valor inicial corresponde al 31/12/2026.' },
      { id: 'ipcInicial', etiqueta: 'IPC del mes base', tipo: 'number', valor: 9841.3581, min: 0, paso: 0.0001, ayuda: 'Solo si ajustás por IPC. Índice nacional de nivel general; el valor inicial es de noviembre de 2025.' },
      { id: 'ipcFinal', etiqueta: 'IPC del último mes a computar', tipo: 'number', valor: 12980.678, min: 0, paso: 0.0001, ayuda: 'Solo si ajustás por IPC. El valor inicial es de noviembre de 2026.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el nuevo alquiler',
        parrafos: [
          'Se divide el índice final por el índice inicial y se multiplica por el alquiler actual. Con $ 500.000 y un ICL que pasa de 29,37 a 38,71, el nuevo alquiler es $ 659.005,79.',
          'Con ICL se comparan dos días: el de inicio y el de actualización. Con IPC se comparan dos meses: para sumar la inflación de diciembre de 2025 a noviembre de 2026, el mes base es noviembre de 2025 y el último es noviembre de 2026. Usá los meses que indique tu contrato.',
          'Usá el número índice publicado, no el porcentaje de variación mensual. Los porcentajes mensuales no se suman.',
        ],
      },
      {
        titulo: 'Qué reglas rigen según la fecha del contrato',
        parrafos: [
          'Desde el 29/12/2023 (DNU 70/2023), las partes pactan libremente el índice y la frecuencia del ajuste. La norma no fija un tope de aumento.',
          'Los contratos anteriores conservan, en general, las reglas vigentes al firmarse. Los de la Ley 27.551 (desde el 01/07/2020 hasta el 17/10/2023) ajustan una vez por año por ICL.',
          'Los firmados entre el 18/10/2023 y el 28/12/2023 siguen la Ley 27.737, con ajustes cada seis meses o más y otro coeficiente. Esta calculadora no sirve para esos contratos.',
        ],
      },
      {
        titulo: 'Qué no calcula',
        parrafos: [
          'No incluye expensas, impuestos, servicios, depósito ni punitorios. Tampoco busca los índices: tenés que ingresar los valores publicados por el BCRA o el INDEC.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BCRA: Comunicación "A" 7096, método del ICL', url: 'https://www.bcra.gob.ar/archivos/Pdfs/comytexord/A7096.pdf' },
      { nombre: 'BCRA: serie diaria del ICL', url: 'https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/diar_icl.xls' },
      { nombre: 'INDEC: serie del IPC por divisiones', url: 'https://www.indec.gob.ar/ftp/cuadros/economia/serie_ipc_divisiones.csv' },
      { nombre: 'InfoLeg: DNU 70/2023, locaciones', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/395000-399999/395521/norma.htm' },
      { nombre: 'Boletín Oficial: Ley 27.737', url: 'https://www.boletinoficial.gob.ar/detalleAviso/primera/296093/20231017' },
      { nombre: 'InfoLeg: Código Civil y Comercial, arts. 5 y 7', url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/235000-239999/235975/texact.htm' },
    ],
    faqs: [
      { pregunta: '¿Qué es el ICL?', respuesta: 'El Índice para Contratos de Locación que publica el BCRA. Combina en partes iguales la variación de los precios al consumidor (IPC) y de los salarios (RIPTE).' },
      { pregunta: '¿Hay un tope para el aumento del alquiler?', respuesta: 'Para los contratos regidos por el DNU 70/2023 la norma no fija un tope: se aplica el índice y la frecuencia que figuren en el contrato.' },
      { pregunta: '¿Cada cuánto se actualiza el alquiler?', respuesta: 'En contratos desde el 29/12/2023, con la frecuencia pactada. En los de la Ley 27.551, una vez por año.' },
      { pregunta: '¿Dónde consulto los índices?', respuesta: 'El ICL, en la serie diaria del BCRA; el IPC, en las series del INDEC. Los enlaces están en las fuentes de esta página.' },
    ],
  },
  {
    slug: 'mexico-cetes-rendimiento',
    pais: 'MX',
    categoria: 'Ahorro e Inversión',
    titulo: 'Calculadora de rendimiento de CETES (México)',
    tituloSeo: 'Rendimiento de CETES 2027: calculadora con ISR',
    descripcion: 'Calcula cuánto ganas en CETES: títulos que compras, interés bruto, retención de ISR 2027, monto neto y reinversión.',
    vigencia: '2027 (retención ISR 0.68 %; tasas de la subasta del 29/12/2026)',
    campos: [
      { id: 'monto', etiqueta: 'Monto a invertir (MXN)', tipo: 'number', valor: 10000, min: 0, paso: 1 },
      { id: 'dias', etiqueta: 'Plazo', tipo: 'select', valor: 28, opciones: [{ valor: 28, texto: '28 días' }, { valor: 91, texto: '91 días' }, { valor: 182, texto: '182 días' }, { valor: 364, texto: '364 días' }] },
      { id: 'tasa', etiqueta: 'Tasa de rendimiento anual (%)', tipo: 'number', valor: 6.5, min: 0, max: 100, paso: 0.01, ayuda: 'Cámbiala según el plazo. Subasta del 29/12/2026: 28 días 6.50 %, 91 días 6.56 %, 182 días 6.73 %. 364 días 7.03 % (subasta del 22/12/2026).' },
      { id: 'reinvertir', etiqueta: 'Reinvertir al vencimiento', tipo: 'checkbox', valor: false },
      { id: 'cantidadPlazos', etiqueta: 'Cantidad de inversiones (si reinviertes)', tipo: 'number', valor: 13, min: 1, max: 120, paso: 1, ayuda: '13 inversiones de 28 días suman 364 días.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el rendimiento de los CETES',
        parrafos: [
          'Los CETES se compran con descuento y al vencimiento pagan su valor nominal de $10. El precio es 10 / (1 + tasa × días / 360), según la descripción técnica de Banxico.',
          'Solo se compran títulos completos: el dinero que no alcanza para otro CETE queda sin invertir. La ganancia bruta es la diferencia entre el valor nominal y lo que pagaste.',
        ],
      },
      {
        titulo: 'Retención de ISR en 2027',
        parrafos: [
          'La Ley de Ingresos de la Federación 2027 (art. 24) fija una retención anual de 0.68 % sobre el capital invertido, no sobre el interés. Aquí se prorratea por días sobre 365.',
          'La retención es, en general, un pago provisional: tu impuesto definitivo depende del interés real (descontando inflación) y de tu declaración anual, que esta calculadora no estima.',
          'Las tasas cambian en cada subasta. Al reinvertir se supone que la tasa y la retención se mantienen, así que es una proyección, sobre todo si pasa de 2027.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Banxico: tasas de la subasta de CETES', url: 'https://www.banxico.org.mx/tipcamb/llenarTasasInteresAction.do?idioma=sp' },
      { nombre: 'Banxico: descripción técnica de los CETES', url: 'https://www.banxico.org.mx/mercados/d/%7B0DE0044F-662D-09D2-C8B3-4F1A8E43655F%7D.pdf' },
      { nombre: 'DOF: Ley de Ingresos de la Federación 2027, art. 24', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5803757' },
    ],
    faqs: [
      { pregunta: '¿Cuánto ISR retienen los CETES en 2027?', respuesta: 'La tasa de retención anual es de 0.68 % sobre el capital. Por ejemplo, $10,000 durante 28 días generan una retención de unos $5.22.' },
      { pregunta: '¿Cuánto cuesta un CETE?', respuesta: 'Su valor nominal es de $10 y se compra por debajo de ese precio. Con 6.50 % a 28 días cuesta aproximadamente $9.95.' },
      { pregunta: '¿La tasa de CETES es fija?', respuesta: 'Queda fija para tu título si lo conservas hasta el vencimiento, pero cambia en cada subasta. Al reinvertir puedes obtener una tasa distinta.' },
    ],
  },
  {
    slug: 'mexico-credito-hipotecario',
    pais: 'MX',
    categoria: 'Ahorro e Inversión',
    titulo: 'Crédito hipotecario y tabla de amortización (México)',
    tituloSeo: 'Calculadora de crédito hipotecario México 2027',
    descripcion: 'Calcula el pago mensual de tu crédito hipotecario a tasa fija en México, los intereses totales y el saldo al cierre de cada año.',
    vigencia: '2027 (tasa de referencia: Banxico, noviembre de 2026, 11.09 %)',
    campos: [
      { id: 'monto', etiqueta: 'Monto del crédito (MXN)', ayuda: 'El valor de la vivienda menos el enganche.', tipo: 'number', valor: 800000, min: 1000, max: 1000000000, paso: 1 },
      { id: 'anios', etiqueta: 'Plazo (años)', tipo: 'number', valor: 15, min: 1, max: 30, paso: 1 },
      { id: 'tasaAnual', etiqueta: 'Tasa de interés anual fija (%)', ayuda: 'El valor inicial es el promedio de Banxico. Usa la de tu oferta.', tipo: 'number', valor: 11.09, min: 0, max: 50, paso: 0.01 },
      { id: 'comisionApertura', etiqueta: 'Comisión por apertura (%)', ayuda: 'Según tu oferta. Déjala en 0 si no aplica.', tipo: 'number', valor: 0, min: 0, max: 10, paso: 0.01 },
      { id: 'segurosMensuales', etiqueta: 'Seguros y cargos por mes (MXN)', ayuda: 'Vida, daños y administración, según tu oferta.', tipo: 'number', valor: 0, min: 0, max: 1000000, paso: 0.01 },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el pago mensual',
        parrafos: [
          'Con tasa fija y pagos iguales, el pago es C · i / (1 − (1 + i)^−n), donde C es el monto del crédito, i la tasa anual dividida entre 12 y n el número de meses.',
          'Al inicio la mayor parte del pago son intereses. Con cada mensualidad baja el saldo, los intereses disminuyen y aumenta el abono a capital.',
        ],
      },
      {
        titulo: 'Cómo leer la tabla de amortización',
        parrafos: [
          'El resultado desglosa la primera mensualidad y muestra el saldo que quedaría al cierre de cada año del crédito (cada 12 pagos).',
          'Banxico reporta para noviembre de 2026 una tasa promedio simple de 11.09 % en hipotecas a tasa fija en pesos, con un mínimo de 9.00 % y un máximo de 21.13 %. La tasa que te ofrezcan depende de tu perfil y del banco.',
        ],
      },
      {
        titulo: 'Qué no incluye esta estimación',
        parrafos: [
          'No calcula el CAT ni incluye avalúo, gastos notariales, impuestos de la compraventa o pagos anticipados. Tampoco modela pagos crecientes, tasas variables ni los esquemas de Infonavit o Fovissste.',
          'Los importes se calculan sin redondear cada mensualidad, por lo que la tabla de tu banco puede diferir en centavos o por el cómputo de días.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Banco de México: tasas y CAT de créditos hipotecarios (cuadro CF303)', url: 'https://www.banxico.org.mx/SieInternet/consultarDirectorioInternetAction.do?sector=18&accion=consultarCuadro&idCuadro=CF303&locale=es' },
      { nombre: 'Ley del ISR, artículo 151, fracción IV', url: 'https://www.gob.mx/cms/uploads/attachment/file/984909/LISR_ART_151_FRACCION_IV.pdf' },
      { nombre: 'SAT: deducción de intereses de créditos hipotecarios', url: 'https://www.sat.gob.mx/minisitio/DeduccionesPersonales/creditos_hipotecarios.html' },
    ],
    faqs: [
      { pregunta: '¿Cuánto se paga al mes por un crédito de 800,000 pesos a 15 años?', respuesta: 'Con una tasa fija de 11.09 % son $9,138.04 al mes y $844,846.89 de intereses en total, sin seguros ni comisiones.' },
      { pregunta: '¿Puedo deducir los intereses de mi hipoteca?', respuesta: 'Puedes deducir los intereses reales (los que exceden la inflación) de un crédito para tu casa habitación, si el monto total de los créditos por ese inmueble no supera 750,000 UDIs y cumples los demás requisitos.' },
      { pregunta: '¿La deducción de intereses tiene un límite anual?', respuesta: 'Sí. El total de tus deducciones personales sujetas al límite general no puede exceder el menor entre cinco veces el valor anual de la UMA y el 15 % de tus ingresos totales.' },
      { pregunta: '¿La tasa de interés es lo mismo que el CAT?', respuesta: 'No. El CAT (Costo Anual Total) suma a los intereses las comisiones, seguros y otros cargos, y sirve para comparar ofertas. Esta calculadora no lo calcula.' },
    ],
  },
  {
    slug: 'espana-prestacion-desempleo',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Calculadora de prestación por desempleo (paro) en España',
    tituloSeo: 'Calculadora del paro 2027: cuánto cobro y cuánto dura',
    descripcion: 'Calcula tu paro en España en 2027: cuantía mensual, topes según hijos, duración según lo cotizado y descuento de la Seguridad Social.',
    vigencia: '2027 (IPREM 600 €)',
    campos: [
      { id: 'baseReguladora', etiqueta: 'Base de cotización media mensual (EUR)', ayuda: 'Promedio de la base por desempleo de los últimos 180 días, sin horas extra. Aparece en tu nómina.', tipo: 'number', valor: 1800, min: 1, max: 100000, paso: 0.01 },
      { id: 'diasCotizados', etiqueta: 'Días cotizados en los últimos 6 años', ayuda: 'Solo los que no hayas usado ya para otra prestación o subsidio.', tipo: 'number', valor: 1080, min: 0, max: 2192, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos a cargo', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'jornada', etiqueta: 'Jornada media de los últimos 180 días (%)', ayuda: '100 si trabajabas a jornada completa.', tipo: 'number', valor: 100, min: 1, max: 100, paso: 0.01 },
    ],
    secciones: [
      {
        titulo: 'Cuánto se cobra de paro',
        parrafos: [
          'La prestación es el 70 % de tu base reguladora durante los primeros 180 días y el 60 % a partir del día 181. La base reguladora es el promedio de las bases de cotización de los últimos 180 días, sin horas extraordinarias.',
          'En 2027, a jornada completa, el máximo es de 1.225 € al mes sin hijos, 1.400 € con un hijo y 1.575 € con dos o más. El mínimo es de 560 € sin hijos y de 749 € con hijos. Con jornada parcial los topes se reducen en proporción.',
        ],
      },
      {
        titulo: 'Cuánto dura',
        parrafos: [
          'Depende de los días cotizados en los seis años anteriores: de 360 a 539 días dan derecho a 120 días de paro; después, cada 180 días cotizados suman 60 días de prestación, hasta un máximo de 720 días con 2.160 o más.',
        ],
      },
      {
        titulo: 'Descuentos',
        parrafos: [
          'El SEPE paga la cuota empresarial a la Seguridad Social y descuenta de tu prestación la tuya: 4,87 % de la base reguladora en 2027 (4,70 % de contingencias comunes más 0,17 % del Mecanismo de Equidad Intergeneracional). La web del SEPE todavía muestra un 4,85 %, que corresponde al mecanismo de 2026.',
          'La retención de IRPF, cuando procede, se descuenta aparte y no está incluida.',
        ],
      },
      {
        titulo: 'Qué no contempla esta estimación',
        parrafos: [
          'Está pensada para quien pierde su empleo en el Régimen General. No cubre suspensiones o reducciones de jornada (ERTE), el sistema especial agrario, los subsidios, la compatibilidad con un trabajo ni la capitalización. Tampoco ajusta la cotización cuando tu base queda por debajo de la mínima de tu grupo.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Ley General de la Seguridad Social (arts. 269, 270 y 273)', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724' },
      { nombre: 'SEPE: cuantías anuales', url: 'https://www.sepe.es/HomeSepe/prestaciones-desempleo/Cuantias-anuales.html' },
      { nombre: 'SEPE: prestación contributiva', url: 'https://www.sepe.es/HomeSepe/prestaciones-desempleo/prestacion-contributiva/prestacion-contributiva-mas-de-un-anyo' },
      { nombre: 'BOE: Orden de cotización 2026 (PJC/297/2026)', url: 'https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf' },
    ],
    faqs: [
      { pregunta: '¿Cuánto tiempo tengo que haber cotizado para cobrar el paro?', respuesta: 'Al menos 360 días en los seis años anteriores a la situación legal de desempleo. Con menos, puede que tengas derecho a un subsidio.' },
      { pregunta: '¿Cobro el paro si me voy voluntariamente?', respuesta: 'Por regla general no: la baja voluntaria no es situación legal de desempleo. Hay excepciones, como ciertas extinciones por modificación de condiciones o por incumplimiento de la empresa.' },
      { pregunta: '¿Quiénes cuentan como hijos a cargo?', respuesta: 'Según el SEPE, los menores de 26 años o mayores con discapacidad, y menores acogidos, que convivan o dependan económicamente de ti y no ingresen más que el salario mínimo.' },
      { pregunta: '¿El paro tributa en el IRPF?', respuesta: 'Sí. Es un rendimiento del trabajo. El SEPE aplica la retención según lo que prevea pagarte en el año.' },
    ],
  },
  {
    slug: 'ecommerce-precio-de-venta-margen',
    pais: 'UY',
    paisesAdicionales: ['AR', 'MX', 'CO', 'ES'],
    categoria: 'E-commerce y Tiendas Online',
    titulo: 'Calculadora de precio de venta y margen neto para tienda online',
    tituloSeo: 'Precio de venta para tienda online: margen e IVA',
    descripcion: 'Calculá a cuánto vender un producto en tu tienda online para ganar el margen que buscás, con IVA, envío, empaque y comisiones.',
    vigencia: 'Parámetros verificados al 31/12/2026 (valores de ejemplo editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: monedasEcommerce },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por 1 USD)', tipo: 'number', valor: 40, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo para pesos uruguayos; actualizalo. Si elegís USD se usa 1. Al cambiar de moneda, cambiá también los importes.' },
      { id: 'costoProducto', etiqueta: 'Costo del producto', tipo: 'number', valor: 500, min: 0, paso: 0.01 },
      { id: 'envio', etiqueta: 'Envío que asume la tienda', tipo: 'number', valor: 150, min: 0, paso: 0.01 },
      { id: 'empaque', etiqueta: 'Empaque', tipo: 'number', valor: 30, min: 0, paso: 0.01 },
      { id: 'iva', etiqueta: 'IVA (%)', tipo: 'number', valor: 22, min: 0, max: 100, paso: 0.1, ayuda: 'Uruguay 22 %, Argentina y España 21 %, Colombia 19 %, México 16 %.' },
      { id: 'comision', etiqueta: 'Comisión porcentual (%)', tipo: 'number', valor: 6, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo editable: varía por plataforma, país, plan y plazo de cobro.' },
      { id: 'comisionFija', etiqueta: 'Comisión fija por venta', tipo: 'number', valor: 12, min: 0, paso: 0.01, ayuda: 'En la moneda elegida. Ejemplo: USD 0,30 a 40 por dólar.' },
      { id: 'margen', etiqueta: 'Margen neto deseado (% sobre venta sin IVA)', tipo: 'number', valor: 20, min: 0, max: 100, paso: 0.1 },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el precio',
        parrafos: [
          'Precio = (costos + comisión fija) / ((1 − margen) / (1 + IVA) − comisión porcentual). Los costos suman producto, envío y empaque.',
          'La comisión se aplica sobre el precio final con IVA, mientras que el margen se mide sobre la venta sin IVA. Por eso no alcanza con sumar porcentajes al costo.',
        ],
      },
      {
        titulo: 'Margen y markup no son lo mismo',
        parrafos: [
          'El margen neto es la ganancia dividida entre la venta sin IVA. El markup compara la venta sin IVA con los costos de producto, envío y empaque.',
          'Tasas generales verificadas al 31/12/2026: Uruguay 22 % (mínima 10 %), Argentina 21 % (también 10,5 % y 27 %), México 16 % (8 % en frontera hasta el 31/12/2027), Colombia 19 % (reducida 5 %) y España 21 % (10 % y 4 % reducidas). Poné la que corresponda a tu producto.',
        ],
      },
      {
        titulo: 'Qué comisiones cargar',
        parrafos: [
          'Las tarifas de plataformas y medios de cobro cambian según país, plan y plazo de acreditación. Los valores iniciales son solo ejemplos: revisá los de tu cuenta.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DGI Uruguay: IVA (T.O. 2023, Título 10)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'ARCA: IVA, Ley 23.349 art. 28', url: 'https://www.arca.gob.ar/' },
      { nombre: 'SAT México: Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'DIAN: Estatuto Tributario, art. 468', url: 'https://www.dian.gov.co/' },
      { nombre: 'AEAT: IVA, Ley 37/1992', url: 'https://sede.agenciatributaria.gob.es/' },
      { nombre: 'Mercado Pago: cargos y comisiones', url: 'https://www.mercadopago.com.uy/ayuda/cargos-comisiones-cobros-online-qr-tarjeta-prepaga_26442' },
      { nombre: 'Tiendanube: costos por transacción', url: 'https://ayuda.tiendanube.com/es_AR/123484-costos-por-transaccion/que-son-los-costos-por-transaccion-de-tiendanube' },
      { nombre: 'Mercado Libre: costos para vender', url: 'https://www.mercadolibre.com.mx/ayuda/Costos-para-vender-productos_870' },
    ],
    faqs: [
      { pregunta: '¿Los costos van con o sin IVA?', respuesta: 'Sin el IVA que puedas descontar. Si tu régimen no permite recuperarlo, cargá el costo completo.' },
      { pregunta: '¿Por qué aparece un error con márgenes altos?', respuesta: 'Porque la comisión y el margen juntos superan lo que queda de cada venta: ningún precio permite cumplir ambos.' },
      { pregunta: '¿Incluye publicidad o impuesto a la renta?', respuesta: 'No. Podés sumar la publicidad por unidad al empaque; los impuestos sobre las ganancias se calculan aparte.' },
    ],
  },
  {
    slug: 'ecommerce-roas-minimo-punto-equilibrio',
    pais: 'UY',
    paisesAdicionales: ['AR', 'MX', 'CO', 'ES'],
    categoria: 'E-commerce y Tiendas Online',
    titulo: 'Calculadora de ROAS mínimo y punto de equilibrio para anuncios',
    tituloSeo: 'ROAS mínimo y punto de equilibrio en Meta y Google Ads',
    descripcion: 'Calculá el ROAS mínimo, el CPA máximo y cuántos pedidos necesitás para no perder dinero con Meta Ads o Google Ads.',
    vigencia: 'Parámetros verificados al 31/12/2026 (valores de ejemplo editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: monedasEcommerce },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por 1 USD)', tipo: 'number', valor: 40, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo para pesos uruguayos; actualizalo. Si elegís USD se usa 1. Al cambiar de moneda, cambiá también los importes.' },
      { id: 'precio', etiqueta: 'Precio de venta por pedido (con IVA)', tipo: 'number', valor: 2000, min: 0.01, paso: 0.01 },
      { id: 'costoVariable', etiqueta: 'Costo variable por pedido (sin IVA recuperable)', tipo: 'number', valor: 900, min: 0, paso: 0.01, ayuda: 'Producto, envío y empaque.' },
      { id: 'iva', etiqueta: 'IVA (%)', tipo: 'number', valor: 22, min: 0, max: 100, paso: 0.1, ayuda: 'Uruguay 22 %, Argentina y España 21 %, Colombia 19 %, México 16 %.' },
      { id: 'comision', etiqueta: 'Comisión porcentual (%)', tipo: 'number', valor: 6, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo editable: varía por plataforma, país, plan y plazo de cobro.' },
      { id: 'comisionFija', etiqueta: 'Comisión fija por venta', tipo: 'number', valor: 12, min: 0, paso: 0.01, ayuda: 'En la moneda elegida. Ejemplo: USD 0,30 a 40 por dólar.' },
      { id: 'recargoAds', etiqueta: 'Recargo o impuesto no recuperable sobre anuncios (%)', tipo: 'number', valor: 0, min: 0, max: 500, paso: 0.1, ayuda: 'Cargos que encarecen la pauta y no podés descontar.' },
      { id: 'cpa', etiqueta: 'CPA previsto (costo publicitario por pedido)', tipo: 'number', valor: 300, min: 0, paso: 0.01 },
      { id: 'costosFijos', etiqueta: 'Costos fijos mensuales', tipo: 'number', valor: 30000, min: 0, paso: 0.01 },
    ],
    secciones: [
      {
        titulo: 'Las fórmulas',
        parrafos: [
          'Margen de contribución = precio / (1 + IVA) − costo variable − (comisión × precio + comisión fija).',
          'El CPA máximo es ese margen dividido entre 1 más el recargo sobre anuncios. El ROAS mínimo es el precio dividido entre el CPA máximo.',
          'Los pedidos de equilibrio son los costos fijos divididos entre lo que deja cada pedido después de pagar la publicidad, redondeados hacia arriba.',
        ],
      },
      {
        titulo: 'Cómo leer el ROAS',
        parrafos: [
          'Las plataformas suelen informar el ingreso que les envía tu tienda. Si envía importes con IVA, compará con el ROAS mínimo con IVA; si envía importes netos, con el ROAS sin IVA.',
          'Un ROAS igual al mínimo solo cubre los costos variables: para pagar los fijos necesitás un resultado superior.',
        ],
      },
      {
        titulo: 'IVA por país',
        parrafos: [
          'Tasas generales verificadas al 31/12/2026: Uruguay 22 % (mínima 10 %), Argentina 21 % (también 10,5 % y 27 %), México 16 % (8 % en frontera hasta el 31/12/2027), Colombia 19 % (reducida 5 %) y España 21 % (10 % y 4 % reducidas). Poné la que corresponda a tu producto.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DGI Uruguay: IVA (T.O. 2023, Título 10)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'ARCA: IVA, Ley 23.349 art. 28', url: 'https://www.arca.gob.ar/' },
      { nombre: 'SAT México: Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'DIAN: Estatuto Tributario, art. 468', url: 'https://www.dian.gov.co/' },
      { nombre: 'AEAT: IVA, Ley 37/1992', url: 'https://sede.agenciatributaria.gob.es/' },
      { nombre: 'Stripe: precios', url: 'https://stripe.com/pricing' },
    ],
    faqs: [
      { pregunta: '¿Qué ROAS es bueno?', respuesta: 'Depende de tus márgenes. Todo valor por encima del mínimo deja contribución; la meta razonable también debe cubrir costos fijos y utilidad.' },
      { pregunta: '¿Por qué no aparecen los pedidos de equilibrio?', respuesta: 'Porque el CPA previsto es igual o mayor que el CPA máximo, de modo que vender más no alcanza para cubrir los costos fijos.' },
      { pregunta: '¿Se consideran devoluciones?', respuesta: 'No de forma separada. Podés incorporarlas como un costo promedio dentro del costo variable.' },
    ],
  },
  {
    slug: 'ecommerce-tienda-propia-vs-marketplace',
    pais: 'UY',
    paisesAdicionales: ['AR', 'MX', 'CO', 'ES'],
    categoria: 'E-commerce y Tiendas Online',
    titulo: 'Comparador de costos: tienda propia vs. marketplace',
    tituloSeo: 'Tienda propia o marketplace: comparador de costos',
    descripcion: 'Compará cuánto ganás al mes vendiendo en tu tienda propia o en un marketplace y descubrí a partir de qué volumen cambia la respuesta.',
    vigencia: 'Parámetros verificados al 31/12/2026 (valores de ejemplo editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: monedasEcommerce },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por 1 USD)', tipo: 'number', valor: 40, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo para pesos uruguayos; actualizalo. Si elegís USD se usa 1. Al cambiar de moneda, cambiá también los importes.' },
      { id: 'pedidos', etiqueta: 'Pedidos mensuales', tipo: 'number', valor: 100, min: 0, paso: 1 },
      { id: 'costoProducto', etiqueta: 'Costo del producto', tipo: 'number', valor: 600, min: 0, paso: 0.01 },
      { id: 'iva', etiqueta: 'IVA (%)', tipo: 'number', valor: 22, min: 0, max: 100, paso: 0.1, ayuda: 'Uruguay 22 %, Argentina y España 21 %, Colombia 19 %, México 16 %.' },
      { id: 'precioMkt', etiqueta: 'Marketplace: precio con IVA', tipo: 'number', valor: 1500, min: 0, paso: 0.01 },
      { id: 'comisionMkt', etiqueta: 'Marketplace: comisión (%)', tipo: 'number', valor: 18, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo: varía por categoría, país y tipo de publicación.' },
      { id: 'comisionFijaMkt', etiqueta: 'Marketplace: comisión fija por venta', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'envioMkt', etiqueta: 'Marketplace: envío que asumís', tipo: 'number', valor: 150, min: 0, paso: 0.01 },
      { id: 'costoFijoMkt', etiqueta: 'Marketplace: costo fijo mensual', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'precioPropia', etiqueta: 'Tienda propia: precio con IVA', tipo: 'number', valor: 1500, min: 0, paso: 0.01 },
      { id: 'comisionPropia', etiqueta: 'Tienda propia: comisión de cobro (%)', tipo: 'number', valor: 6, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo editable.' },
      { id: 'comisionFijaPropia', etiqueta: 'Tienda propia: comisión fija por venta', tipo: 'number', valor: 12, min: 0, paso: 0.01 },
      { id: 'envioPropia', etiqueta: 'Tienda propia: envío que asumís', tipo: 'number', valor: 150, min: 0, paso: 0.01 },
      { id: 'publicidadPropia', etiqueta: 'Tienda propia: publicidad por pedido', tipo: 'number', valor: 150, min: 0, paso: 0.01 },
      { id: 'costoFijoPropia', etiqueta: 'Tienda propia: costo fijo mensual', tipo: 'number', valor: 1560, min: 0, paso: 0.01, ayuda: 'Plan, apps y dominio. Ejemplo: Shopify Basic USD 39 mensual (USD 29 con pago anual) a 40 por dólar, sin apps.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se compara',
        parrafos: [
          'Para cada canal: contribución = precio / (1 + IVA) − producto − envío − publicidad − comisiones. La ganancia mensual es pedidos por contribución menos costos fijos.',
          'El volumen de cruce es la diferencia de costos fijos dividida entre la diferencia de contribuciones. Si no existe un cruce positivo, un canal gana con cualquier volumen o ambos empatan.',
        ],
      },
      {
        titulo: 'Lo que el número no muestra',
        parrafos: [
          'Un marketplace aporta tráfico propio; una tienda propia exige generarlo, pero te deja la relación con el cliente. Por eso conviene estimar la publicidad por pedido con datos reales.',
          'El comparador supone la misma cantidad de pedidos en ambos canales.',
        ],
      },
      {
        titulo: 'Tarifas e IVA',
        parrafos: [
          'Al 31/12/2026 Shopify Basic figura a USD 29 por mes con pago anual o USD 39 mensual. Las tarifas de otros servicios varían por país, plan y plazo: consultá sus centros de ayuda.',
          'Tasas generales verificadas al 31/12/2026: Uruguay 22 % (mínima 10 %), Argentina 21 % (también 10,5 % y 27 %), México 16 % (8 % en frontera hasta el 31/12/2027), Colombia 19 % (reducida 5 %) y España 21 % (10 % y 4 % reducidas). Poné la que corresponda a tu producto.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Shopify: precios', url: 'https://www.shopify.com/pricing' },
      { nombre: 'Mercado Libre: costos para vender', url: 'https://www.mercadolibre.com.mx/ayuda/Costos-para-vender-productos_870' },
      { nombre: 'Tiendanube: costos por transacción', url: 'https://ayuda.tiendanube.com/es_AR/123484-costos-por-transaccion/que-son-los-costos-por-transaccion-de-tiendanube' },
      { nombre: 'DGI Uruguay: IVA (T.O. 2023, Título 10)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'ARCA: IVA, Ley 23.349 art. 28', url: 'https://www.arca.gob.ar/' },
      { nombre: 'SAT México: Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'DIAN: Estatuto Tributario, art. 468', url: 'https://www.dian.gov.co/' },
      { nombre: 'AEAT: IVA, Ley 37/1992', url: 'https://sede.agenciatributaria.gob.es/' },
    ],
    faqs: [
      { pregunta: '¿Puedo vender en ambos canales?', respuesta: 'Sí. Esta herramienta compara cada uno por separado con el mismo volumen; si combinás canales, evaluá cuántos pedidos aporta cada uno.' },
      { pregunta: '¿Dónde cargo la publicidad del marketplace?', respuesta: 'Si pagás anuncios dentro del marketplace, sumá su costo por pedido a la comisión fija de ese canal.' },
      { pregunta: '¿Qué significa que un canal domina?', respuesta: 'Que no hay un volumen positivo en el que el otro lo supere.' },
    ],
  },
  {
    slug: 'ecommerce-cuanto-cobrar-para-recibir-neto',
    pais: 'UY',
    paisesAdicionales: ['AR', 'MX', 'CO', 'ES'],
    categoria: 'E-commerce y Tiendas Online',
    titulo: 'Comisiones de pasarelas de pago: cuánto cobrar para recibir un neto',
    tituloSeo: 'Cuánto cobrar para recibir un neto tras las comisiones',
    descripcion: 'Calculá el importe a cobrar para que, descontadas comisión, impuesto y retenciones de la pasarela, te quede el neto que querés.',
    vigencia: 'Parámetros verificados al 31/12/2026 (valores de ejemplo editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: monedasEcommerce },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por 1 USD)', tipo: 'number', valor: 40, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo para pesos uruguayos; actualizalo. Si elegís USD se usa 1. Al cambiar de moneda, cambiá también los importes.' },
      { id: 'neto', etiqueta: 'Monto neto que querés recibir', tipo: 'number', valor: 1000, min: 0, paso: 0.01 },
      { id: 'comision', etiqueta: 'Comisión porcentual (%)', tipo: 'number', valor: 2.9, min: 0, max: 100, paso: 0.01, ayuda: 'Referencia Stripe con tarjetas domésticas de EE. UU.; varía por país y medio de pago.' },
      { id: 'comisionFija', etiqueta: 'Comisión fija por venta', tipo: 'number', valor: 12, min: 0, paso: 0.01, ayuda: 'En la moneda elegida. Ejemplo: USD 0,30 a 40 por dólar.' },
      { id: 'impuestoComision', etiqueta: 'Impuesto sobre la comisión (%)', tipo: 'number', valor: 22, min: 0, max: 100, paso: 0.1, ayuda: 'Por ejemplo, IVA sobre la comisión.' },
      { id: 'retencion', etiqueta: 'Retención sobre el cobro (%)', tipo: 'number', valor: 0, min: 0, max: 100, paso: 0.1, ayuda: 'Opcional.' },
    ],
    secciones: [
      {
        titulo: 'La fórmula',
        parrafos: [
          'Importe = (neto + fija × (1 + impuesto)) / (1 − comisión × (1 + impuesto) − retención). Se redondea hacia arriba al centavo para que nunca recibas menos de lo pedido.',
          'Sumar el porcentaje de comisión al neto no alcanza, porque la comisión también se calcula sobre ese recargo.',
        ],
      },
      {
        titulo: 'Referencias de tarifas',
        parrafos: [
          'Stripe publica 2,9 % + USD 0,30 por transacción exitosa con tarjetas domésticas de EE. UU. Mercado Pago, PayPal y otros servicios tienen condiciones que cambian por país, medio y plazo.',
          'Antes de trasladar recargos al comprador, revisá las reglas de tu pasarela y la normativa de consumo de tu país.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Stripe: precios', url: 'https://stripe.com/pricing' },
      { nombre: 'Mercado Pago: cargos y comisiones', url: 'https://www.mercadopago.com.uy/ayuda/cargos-comisiones-cobros-online-qr-tarjeta-prepaga_26442' },
      { nombre: 'PayPal', url: 'https://www.paypal.com/' },
      { nombre: 'DGI Uruguay: IVA (T.O. 2023, Título 10)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'ARCA: IVA, Ley 23.349 art. 28', url: 'https://www.arca.gob.ar/' },
      { nombre: 'SAT México: Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'DIAN: Estatuto Tributario, art. 468', url: 'https://www.dian.gov.co/' },
      { nombre: 'AEAT: IVA, Ley 37/1992', url: 'https://sede.agenciatributaria.gob.es/' },
    ],
    faqs: [
      { pregunta: '¿Por qué el neto puede superar en centavos lo pedido?', respuesta: 'Porque el importe se redondea hacia arriba.' },
      { pregunta: '¿La retención es un costo definitivo?', respuesta: 'No siempre: algunas retenciones son pagos a cuenta que después se descuentan de impuestos. Aquí se restan porque reducen lo que se acredita.' },
      { pregunta: '¿Incluye la conversión de moneda?', respuesta: 'No. Si tu pasarela cobra por convertir, sumá ese porcentaje a la comisión como aproximación.' },
    ],
  },
  {
    slug: 'ecommerce-envio-gratis-ticket-minimo',
    pais: 'UY',
    paisesAdicionales: ['AR', 'MX', 'CO', 'ES'],
    categoria: 'E-commerce y Tiendas Online',
    titulo: 'Calculadora de envío gratis: ticket mínimo o suba de precio',
    tituloSeo: 'Envío gratis: ticket mínimo para no perder margen',
    descripcion: 'Calculá desde qué monto podés ofrecer envío gratis sin ganar menos por pedido, o cuánto subir el precio si no ponés mínimo.',
    vigencia: 'Parámetros verificados al 31/12/2026 (valores de ejemplo editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: monedasEcommerce },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por 1 USD)', tipo: 'number', valor: 40, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo para pesos uruguayos; actualizalo. Si elegís USD se usa 1. Al cambiar de moneda, cambiá también los importes.' },
      { id: 'ticket', etiqueta: 'Ticket promedio de productos (con IVA)', tipo: 'number', valor: 1500, min: 0.01, paso: 0.01 },
      { id: 'envioCliente', etiqueta: 'Envío que hoy paga el cliente', tipo: 'number', valor: 200, min: 0, paso: 0.01 },
      { id: 'costoEnvio', etiqueta: 'Costo real del envío', tipo: 'number', valor: 220, min: 0, paso: 0.01 },
      { id: 'mercaderia', etiqueta: 'Costo de mercadería (% del ticket)', tipo: 'number', valor: 50, min: 0, max: 100, paso: 0.1 },
      { id: 'iva', etiqueta: 'IVA (%)', tipo: 'number', valor: 22, min: 0, max: 100, paso: 0.1, ayuda: 'Uruguay 22 %, Argentina y España 21 %, Colombia 19 %, México 16 %.' },
      { id: 'comision', etiqueta: 'Comisión porcentual (%)', tipo: 'number', valor: 6, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo editable: varía por plataforma, país, plan y plazo de cobro.' },
      { id: 'comisionFija', etiqueta: 'Comisión fija por venta', tipo: 'number', valor: 12, min: 0, paso: 0.01, ayuda: 'En la moneda elegida. Ejemplo: USD 0,30 a 40 por dólar.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el mínimo',
        parrafos: [
          'Cada peso adicional de compra deja 1 / (1 + IVA) − mercadería − comisión. El ticket mínimo es el actual más el envío que dejás de cobrar, neto de IVA y comisión, dividido entre ese margen.',
          'Así la ganancia por pedido queda igual que hoy.',
        ],
      },
      {
        titulo: 'La alternativa sin mínimo',
        parrafos: [
          'Si preferís ofrecer envío gratis en todas las compras, podés sumar al precio de los productos lo que hoy paga el cliente por el envío y conservar la misma ganancia.',
          'Ninguna de las dos opciones prevé cómo reaccionará la demanda: probala y medí conversión y ticket real.',
        ],
      },
      {
        titulo: 'IVA y comisiones',
        parrafos: [
          'Tasas generales verificadas al 31/12/2026: Uruguay 22 % (mínima 10 %), Argentina 21 % (también 10,5 % y 27 %), México 16 % (8 % en frontera hasta el 31/12/2027), Colombia 19 % (reducida 5 %) y España 21 % (10 % y 4 % reducidas). Poné la que corresponda a tu producto.',
          'Las comisiones de cada plataforma varían; verificalas en tu cuenta.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DGI Uruguay: IVA (T.O. 2023, Título 10)', url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10' },
      { nombre: 'ARCA: IVA, Ley 23.349 art. 28', url: 'https://www.arca.gob.ar/' },
      { nombre: 'SAT México: Ley del IVA, art. 1o', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'DIAN: Estatuto Tributario, art. 468', url: 'https://www.dian.gov.co/' },
      { nombre: 'AEAT: IVA, Ley 37/1992', url: 'https://sede.agenciatributaria.gob.es/' },
      { nombre: 'Tiendanube: costos por transacción', url: 'https://ayuda.tiendanube.com/es_AR/123484-costos-por-transaccion/que-son-los-costos-por-transaccion-de-tiendanube' },
      { nombre: 'Mercado Pago: cargos y comisiones', url: 'https://www.mercadopago.com.uy/ayuda/cargos-comisiones-cobros-online-qr-tarjeta-prepaga_26442' },
    ],
    faqs: [
      { pregunta: '¿El porcentaje de mercadería se calcula con IVA?', respuesta: 'Se mide sobre el ticket con IVA: si vendés a 1.000 y la mercadería cuesta 500, es 50 %.' },
      { pregunta: '¿Qué pasa si el margen es muy bajo?', respuesta: 'Si vender más no deja margen, ningún mínimo compensa el envío y la calculadora lo indica.' },
      { pregunta: '¿Los clientes llegarán al mínimo?', respuesta: 'No está garantizado. Compará el aumento necesario con la distribución real de tus pedidos.' },
    ],
  },
  {
    slug: 'espana-paga-extra',
    pais: 'ES',
    categoria: 'Salarios e Impuestos',
    titulo: 'Paga extra y prorrateo salarial (España)',
    tituloSeo: 'Calculadora de paga extra y prorrateo España 2027',
    descripcion: 'Calcula cuánto cobras de paga extra, tu nómina con las pagas prorrateadas en 12 meses, la parte ya generada y si llegas al SMI 2027.',
    vigencia: '2027',
    campos: [
      { id: 'brutoAnual', etiqueta: 'Salario bruto anual (EUR)', ayuda: 'Incluidas las pagas extra.', tipo: 'number', valor: 28000, min: 0, paso: 1 },
      { id: 'numeroExtras', etiqueta: 'Pagas extra al año', ayuda: 'El mínimo legal es 2; tu convenio puede fijar más.', tipo: 'select', valor: 2, opciones: [{ valor: 2, texto: '2 (14 pagas)' }, { valor: 3, texto: '3 (15 pagas)' }, { valor: 4, texto: '4 (16 pagas)' }] },
      { id: 'prorrateadas', etiqueta: 'Cómo cobras las pagas extra', tipo: 'select', valor: 0, opciones: [{ valor: 0, texto: 'Aparte' }, { valor: 1, texto: 'Prorrateadas en 12 mensualidades' }] },
      { id: 'devengo', etiqueta: 'Devengo de cada paga extra', ayuda: 'Lo fija tu convenio.', tipo: 'select', valor: 1, opciones: [{ valor: 1, texto: 'Anual' }, { valor: 2, texto: 'Semestral' }] },
      { id: 'diasDevengados', etiqueta: 'Días generados de la próxima paga extra', ayuda: 'Días naturales desde que empezó su devengo.', tipo: 'number', valor: 90, min: 0, max: 366, paso: 1 },
      { id: 'jornada', etiqueta: 'Jornada (%)', ayuda: '100 es jornada completa.', tipo: 'number', valor: 100, min: 1, max: 100, paso: 0.1 },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula la paga extra',
        parrafos: [
          'El Estatuto de los Trabajadores reconoce al menos dos pagas extraordinarias al año: una en Navidad y otra en el mes que fije el convenio o el acuerdo de empresa. El convenio también determina su cuantía.',
          'Esta calculadora supone que cada paga extra equivale a una mensualidad: divide el bruto anual entre 14, 15 o 16. Si tu convenio paga solo el salario base u otra cantidad, el importe real será distinto.',
        ],
      },
      {
        titulo: 'Qué significa prorratear las pagas',
        parrafos: [
          'Si el convenio lo permite, las pagas extra se reparten en las doce mensualidades. Cobras más cada mes (el bruto anual entre 12) y no recibes ingresos adicionales en verano ni en Navidad. El total anual es el mismo.',
          'Para la Seguridad Social las pagas extra se prorratean siempre en la base de cotización, las cobres cada mes o aparte.',
        ],
      },
      {
        titulo: 'Salario mínimo en 2027',
        parrafos: [
          'El SMI de 2027 es de 1.286 € al mes en 14 pagas, con un mínimo de 18.004 € brutos al año a jornada completa (unos 1.500,33 € al mes en 12 pagas). A jornada parcial se reduce en proporción.',
          'La comparación usa el salario bruto anual en dinero que indiques. No descuenta IRPF ni cotizaciones, y no contempla las reglas de los contratos temporales de hasta 120 días ni del empleo del hogar.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'BOE: Estatuto de los Trabajadores, art. 31', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430' },
      { nombre: 'BOE: Real Decreto 1013/2026, SMI 2027', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24189' },
      { nombre: 'BOE: Ley General de la Seguridad Social, art. 147', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724' },
    ],
    faqs: [
      { pregunta: '¿Es obligatorio cobrar 14 pagas?', respuesta: 'Hay derecho a dos pagas extra al año, pero el convenio colectivo puede acordar que se prorrateen en las doce mensualidades.' },
      { pregunta: '¿Gano menos si me prorratean las pagas?', respuesta: 'No en el total bruto anual: cambia el reparto. Con prorrateo cobras más cada mes y no hay pagas en verano ni en Navidad.' },
      { pregunta: '¿Cobro la paga extra si dejo la empresa antes?', respuesta: 'Sí, la parte ya generada se incluye en el finiquito, salvo que ya la estuvieras cobrando prorrateada.' },
      { pregunta: '¿El importe mostrado es neto?', respuesta: 'No. Es bruto: la empresa aplicará la retención de IRPF y las cotizaciones que correspondan.' },
    ],
  },
  {
    slug: 'uruguay-cobro-exterior-usd',
    pais: 'UY',
    categoria: 'Freelance y Exterior',
    titulo: 'Calculadora de cobro del exterior en dólares (Uruguay)',
    tituloSeo: 'Cobrar del exterior en Uruguay: IRPF y neto en USD',
    descripcion: 'Estimá cuánto te queda al cobrar servicios al exterior en dólares desde Uruguay: comisiones, IRPF o IRAE, aportes y neto en pesos y USD.',
    vigencia: '2026 (BPC $ 6.864; la BPC 2027 no estaba publicada al 31/12/2026)',
    campos: [
      { id: 'montoUsd', etiqueta: 'Facturado en el mes, sin IVA (USD)', tipo: 'number', valor: 3000, min: 0, paso: 0.01 },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (UYU por USD)', tipo: 'number', valor: 41.34, min: 0.01, paso: 0.01, ayuda: 'Referencia BCU del 30/12/2026. Ingresá el de tu cobro.' },
      { id: 'comisionPorcentaje', etiqueta: 'Comisión de cobro (%)', tipo: 'number', valor: 1, min: 0, max: 100, paso: 0.01, ayuda: 'Valor de ejemplo: usá la tarifa de tu medio de cobro.' },
      { id: 'comisionFijaUsd', etiqueta: 'Comisión fija (USD)', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'regimen', etiqueta: 'Impuesto a la renta', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'IRPF (Categoría II)' },
        { valor: 2, texto: 'IRAE (tasa efectiva que ingreses)' },
      ] },
      { id: 'tasaIrae', etiqueta: 'Tasa efectiva de IRAE sobre lo facturado (%)', tipo: 'number', valor: 12, min: 0, max: 25, paso: 0.01, ayuda: 'Solo para IRAE. Es un ejemplo: confirmá la tuya con tu contador.' },
      { id: 'aportes', etiqueta: 'Aportes mensuales BPS/FONASA o Caja (UYU)', tipo: 'number', valor: 8000, min: 0, paso: 1, ayuda: 'Valor de ejemplo: depende de tu categoría o profesión.' },
      { id: 'gastos', etiqueta: 'Otros gastos mensuales (UYU)', tipo: 'number', valor: 0, min: 0, paso: 1 },
      { id: 'hijos', etiqueta: 'Hijos menores a cargo (IRPF)', tipo: 'number', valor: 0, min: 0, max: 20, paso: 1 },
      { id: 'porcentajeDeduccionHijos', etiqueta: 'Deducción por hijos que te corresponde', tipo: 'select', valor: 100, opciones: reparto },
    ],
    secciones: [
      {
        titulo: 'Cómo se calcula el IRPF de un independiente',
        parrafos: [
          'A lo facturado sin IVA se le resta un 30 % fijo en concepto de gastos. Sobre el 70 % restante se aplica la escala mensual en BPC: 0 % hasta 7, 10 % hasta 10, 15 % hasta 15, 24 % hasta 30, 25 % hasta 50, 27 % hasta 75, 31 % hasta 115 y 36 % por encima.',
          'Después se resta un crédito por deducciones (aportes e hijos): 14 % de su valor si facturás hasta 15 BPC al mes ($ 102.960) y 8 % si facturás más.',
          'La DGI liquida los anticipos por bimestre y hay una declaración anual. Esta calculadora muestra una estimación de un mes típico y supone que los aportes ingresados son deducibles.',
        ],
      },
      {
        titulo: 'Exportación de servicios, IVA e IRAE',
        parrafos: [
          'Los servicios que se consideran exportación pueden estar exonerados de IVA, siempre que cumplan las condiciones que fija la DGI. No todo servicio prestado a un cliente del exterior califica: revisá tu caso.',
          'Quien tributa IRAE, por opción u obligación, no paga IRPF por esa actividad. Como el IRAE depende de la contabilidad o del régimen ficto, acá ingresás directamente la tasa efectiva sobre lo facturado.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'DGI: IRPF para trabajadores independientes', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-independientes' },
      { nombre: 'DGI: Base de Prestaciones y Contribuciones (Decreto 11/026)', url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/base-prestaciones-contribuciones-bpc' },
      { nombre: 'BPS: Comunicado R 5/2026, escalas de IRPF', url: 'https://www.bps.gub.uy/bps/file/23860/3/2026---comunicado-r-5---valores-escalas-irpf-2026.pdf' },
      { nombre: 'BCU: cotizaciones', url: 'https://www.bcu.gub.uy/' },
    ],
    faqs: [
      { pregunta: '¿Tengo que pagar IRPF si cobro del exterior?', respuesta: 'Si prestás el servicio desde Uruguay como trabajador independiente, en general sí: que el cliente esté fuera no lo deja por sí solo fuera del impuesto.' },
      { pregunta: '¿La exportación de servicios paga IVA?', respuesta: 'Puede estar exonerada si se cumplen los requisitos de la DGI para considerarla exportación.' },
      { pregunta: '¿Qué tipo de cambio conviene ingresar?', respuesta: 'Para estimar tu dinero disponible, el que realmente obtengas al convertir. Para liquidar impuestos, la DGI fija su propio criterio de conversión.' },
    ],
  },
  {
    slug: 'argentina-cobro-exterior-monotributo',
    pais: 'AR',
    categoria: 'Freelance y Exterior',
    titulo: 'Calculadora de cobro del exterior con Monotributo (Argentina)',
    tituloSeo: 'Cobrar en dólares con Monotributo: neto y categoría 2026',
    descripcion: 'Calculá tu neto al exportar servicios desde Argentina: categoría y cuota de Monotributo, Ingresos Brutos y comisiones, en pesos y dólares.',
    vigencia: '2026 (Monotributo desde el 01/08/2026; consultado el 31/12/2026)',
    campos: [
      { id: 'montoUsd', etiqueta: 'Facturación mensual (USD)', tipo: 'number', valor: 2000, min: 0, paso: 0.01 },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (ARS por USD)', tipo: 'number', valor: 1450, min: 0.01, paso: 0.01, ayuda: 'Es un valor de ejemplo, no una cotización: ingresá el del día.' },
      { id: 'comisionPorcentaje', etiqueta: 'Comisión de cobro (%)', tipo: 'number', valor: 1, min: 0, max: 100, paso: 0.01, ayuda: 'Valor de ejemplo.' },
      { id: 'comisionFijaUsd', etiqueta: 'Comisión fija (USD)', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'iibb', etiqueta: 'Ingresos Brutos (%)', tipo: 'number', valor: 0, min: 0, max: 10, paso: 0.01, ayuda: 'Dejalo en 0 si tu jurisdicción exime la exportación de servicios.' },
      { id: 'condicion', etiqueta: 'Tu situación', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'Pago impuesto, jubilación y obra social' },
        { valor: 2, texto: 'Ya aporto en otro régimen (solo impuesto)' },
        { valor: 3, texto: 'Jubilado (sin obra social)' },
      ] },
    ],
    secciones: [
      {
        titulo: 'Categoría según tu facturación proyectada',
        parrafos: [
          'La calculadora multiplica tu facturación mensual por 12, la convierte a pesos y busca la categoría cuyo tope la cubre: desde $ 12.009.410,45 en la A hasta $ 126.610.838,75 en la K. La cuota es la de prestación de servicios.',
          'No considera superficie, energía ni alquileres, que también pueden subir tu categoría. ARCA actualiza los montos para febrero y agosto.',
        ],
      },
      {
        titulo: 'Factura E y cobro en moneda extranjera',
        parrafos: [
          'Las ventas al exterior se documentan con Factura E, que no lleva IVA.',
          'La Comunicación "A" 8481 del BCRA (14/09/2026) eliminó para personas humanas el tope anual anterior de USD 36.000 para acreditar en una cuenta local en moneda extranjera los cobros por exportación de servicios, sin liquidación obligatoria en el mercado de cambios.',
          'Ingresos Brutos es un impuesto provincial: la exención y la alícuota cambian según dónde estés inscripto.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'ARCA: categorías del Monotributo', url: 'https://www.arca.gob.ar/monotributo/categorias.asp' },
      { nombre: 'BCRA: regulaciones de exterior y cambios (Com. "A" 8481)', url: 'https://www.bcra.gob.ar/SistemasFinancierosYdePagos/Regulaciones_exterior_y_cambios.asp' },
    ],
    faqs: [
      { pregunta: '¿Puedo exportar servicios siendo monotributista?', respuesta: 'Sí. Facturás con Factura E y esos ingresos cuentan para tu categoría igual que los del mercado local.' },
      { pregunta: '¿Estoy obligado a pasar a pesos los dólares que cobro?', respuesta: 'La Comunicación "A" 8481 permite a las personas humanas acreditarlos en una cuenta en moneda extranjera sin liquidación obligatoria. Verificá las condiciones con tu banco.' },
      { pregunta: '¿Qué pasa si supero la categoría K?', respuesta: 'Quedás fuera del Monotributo y pasás al régimen general. La calculadora te avisa y no estima ese caso.' },
    ],
  },
  {
    slug: 'mexico-resico-exportacion-servicios',
    pais: 'MX',
    categoria: 'Freelance y Exterior',
    titulo: 'Calculadora RESICO para exportación de servicios (México)',
    tituloSeo: 'RESICO y cobros del exterior: calculadora de ISR México',
    descripcion: 'Calcula el ISR en RESICO y tu neto al cobrar servicios al extranjero: tasa mensual, comisiones y gastos, en pesos y dólares.',
    vigencia: '2026 (LISR art. 113-E; consultado el 31/12/2026)',
    campos: [
      { id: 'montoUsd', etiqueta: 'Cobrado en el mes, sin IVA (USD)', tipo: 'number', valor: 3000, min: 0, paso: 0.01 },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (MXN por USD)', tipo: 'number', valor: 18, min: 0.01, paso: 0.0001, ayuda: 'Es un valor de ejemplo, no una cotización.' },
      { id: 'comisionPorcentaje', etiqueta: 'Comisión de cobro (%)', tipo: 'number', valor: 1, min: 0, max: 100, paso: 0.01, ayuda: 'Valor de ejemplo.' },
      { id: 'comisionFijaUsd', etiqueta: 'Comisión fija (USD)', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'gastos', etiqueta: 'Gastos fijos mensuales (MXN)', tipo: 'number', valor: 0, min: 0, paso: 1 },
      { id: 'seguridadSocial', etiqueta: 'Seguridad social voluntaria (MXN)', tipo: 'number', valor: 0, min: 0, paso: 1 },
    ],
    secciones: [
      {
        titulo: 'Tasas mensuales de RESICO',
        parrafos: [
          'La tasa se aplica sobre todo lo efectivamente cobrado sin IVA, sin restar deducciones: 1 % hasta $ 25,000; 1.10 % hasta $ 50,000; 1.50 % hasta $ 83,333.33; 2 % hasta $ 208,333.33 y 2.50 % por encima.',
          'No es una escala por tramos: al pasar de un límite, la tasa nueva se aplica a todo el ingreso del mes. Las comisiones y gastos reducen lo que te queda, pero no el ISR.',
        ],
      },
      {
        titulo: 'Tope de ingresos e IVA de exportación',
        parrafos: [
          'El tope anual es de $ 3,500,000 en 2026 y de $ 5,000,000 a partir de 2027. La calculadora proyecta tu mes por 12 y muestra una alerta orientativa si lo superas.',
          'La exportación de servicios puede gravarse con IVA a tasa 0 % (art. 29 de la LIVA) si se cumplen los requisitos: CFDI, aprovechamiento en el extranjero y pago desde una cuenta del exterior, entre otros.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Ley del ISR, art. 113-E', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf' },
      { nombre: 'Ley del IVA, art. 29', url: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf' },
      { nombre: 'SAT', url: 'https://www.sat.gob.mx/' },
    ],
    faqs: [
      { pregunta: '¿Cobrar en dólares me saca de RESICO?', respuesta: 'La moneda no lo determina. Importan los requisitos del régimen y el tope de ingresos, medidos en pesos.' },
      { pregunta: '¿Las comisiones reducen el ISR?', respuesta: 'No. En RESICO el ISR se calcula sobre el ingreso cobrado sin deducciones.' },
      { pregunta: '¿Toda venta al extranjero va a tasa 0 % de IVA?', respuesta: 'No. Solo si el servicio está entre los supuestos de la ley y cumples las condiciones y la documentación.' },
    ],
  },
  {
    slug: 'freelance-comparador-comisiones-cobro-internacional',
    pais: 'CO',
    paisesAdicionales: ['UY', 'AR', 'MX', 'ES'],
    categoria: 'Freelance y Exterior',
    titulo: 'Comparador de comisiones para cobrar del exterior',
    tituloSeo: 'Comparar comisiones de cobro internacional para freelancers',
    descripcion: 'Compará tres formas de cobrar en dólares: comisión, cargo fijo, margen de conversión e impuesto bancario, con el neto en USD y moneda local.',
    vigencia: 'Referencias de tarifas consultadas el 31/12/2026 (editables)',
    campos: [
      { id: 'montoUsd', etiqueta: 'Monto a cobrar (USD)', tipo: 'number', valor: 1000, min: 0, paso: 0.01 },
      { id: 'moneda', etiqueta: 'Tu moneda local', tipo: 'select', valor: 5, opciones: [
        { valor: 5, texto: 'Peso colombiano (COP)' },
        { valor: 2, texto: 'Peso uruguayo (UYU)' },
        { valor: 3, texto: 'Peso argentino (ARS)' },
        { valor: 4, texto: 'Peso mexicano (MXN)' },
        { valor: 1, texto: 'Euro (EUR)' },
      ] },
      { id: 'tipoCambio', etiqueta: 'Tipo de cambio (moneda local por USD)', tipo: 'number', valor: 3800, min: 0.0001, paso: 0.0001, ayuda: 'Ejemplo en COP. Si cambiás de moneda, actualizá este valor.' },
      { id: 'porcentajeA', etiqueta: 'Opción A (ref. Wise): comisión (%)', tipo: 'number', valor: 0, min: 0, max: 100, paso: 0.01 },
      { id: 'fijaA', etiqueta: 'Opción A: comisión fija (USD)', tipo: 'number', valor: 6.11, min: 0, paso: 0.01, ayuda: 'Cargo por recibir un wire. Poné 0 si recibís por ACH local.' },
      { id: 'margenA', etiqueta: 'Opción A: conversión o retiro (%)', tipo: 'number', valor: 0.5, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo: la conversión parte de 0,23 % según la moneda.' },
      { id: 'porcentajeB', etiqueta: 'Opción B (ref. Payoneer): comisión (%)', tipo: 'number', valor: 1, min: 0, max: 100, paso: 0.01 },
      { id: 'fijaB', etiqueta: 'Opción B: comisión fija (USD)', tipo: 'number', valor: 0, min: 0, paso: 0.01 },
      { id: 'margenB', etiqueta: 'Opción B: conversión o retiro (%)', tipo: 'number', valor: 2, min: 0, max: 100, paso: 0.01, ayuda: 'Ejemplo dentro del rango publicado de 1,2 % a 4 %.' },
      { id: 'porcentajeC', etiqueta: 'Opción C (ejemplo): comisión (%)', tipo: 'number', valor: 3.49, min: 0, max: 100, paso: 0.01, ayuda: 'No corresponde a ninguna empresa: cargá tu billetera o banco.' },
      { id: 'fijaC', etiqueta: 'Opción C (ejemplo): comisión fija (USD)', tipo: 'number', valor: 0.49, min: 0, paso: 0.01 },
      { id: 'margenC', etiqueta: 'Opción C (ejemplo): conversión o retiro (%)', tipo: 'number', valor: 3, min: 0, max: 100, paso: 0.01 },
      { id: 'aplicarImpuesto', etiqueta: 'Aplicar impuesto bancario (por ejemplo, GMF en Colombia)', tipo: 'checkbox', valor: false },
      { id: 'impuestoBancario', etiqueta: 'Impuesto bancario (%)', tipo: 'number', valor: 0.4, min: 0, max: 100, paso: 0.01, ayuda: 'El GMF (4x1000) es 0,4 %. Una cuenta marcada está exenta hasta 350 UVT por mes.' },
    ],
    secciones: [
      {
        titulo: 'Cómo se comparan las opciones',
        parrafos: [
          'En cada opción se resta primero la comisión porcentual y la fija. Sobre el saldo se descuenta el margen de conversión o retiro y, si lo activás, el impuesto bancario.',
          'El orden surge solo de la cuenta. Ninguna opción está patrocinada ni recibe trato preferente.',
        ],
      },
      {
        titulo: 'De dónde salen los valores iniciales',
        parrafos: [
          'La opción A toma como referencia las tarifas publicadas por Wise y la B las de Payoneer, consultadas el 31/12/2026. La C es un ejemplo inventado para que cargues otra alternativa.',
          'Las tarifas cambian según país, moneda, método de pago y tipo de cuenta. Además, un tipo de cambio peor que el de mercado es un costo aunque no figure como comisión.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Wise: precios (página del proveedor)', url: 'https://wise.com/us/pricing/' },
      { nombre: 'Payoneer: precios (página del proveedor)', url: 'https://www.payoneer.com/about/pricing/' },
      { nombre: 'DIAN (GMF, Estatuto Tributario art. 879)', url: 'https://www.dian.gov.co/' },
    ],
    faqs: [
      { pregunta: '¿Por qué una opción sin comisión puede salir más cara?', respuesta: 'Porque el costo puede estar en el margen de conversión o en un cargo fijo. Lo que importa es el neto que recibís.' },
      { pregunta: '¿Conviene siempre la misma opción?', respuesta: 'No. Los cargos fijos pesan más en cobros chicos y los porcentuales en cobros grandes. Probá con tus montos habituales.' },
      { pregunta: '¿Estas tarifas son las que me van a cobrar?', respuesta: 'Son puntos de partida. Confirmá las que correspondan a tu cuenta y reemplazalas.' },
    ],
  },
  {
    slug: 'freelance-tarifa-por-hora',
    pais: 'ES',
    paisesAdicionales: ['UY', 'AR', 'MX', 'CO'],
    categoria: 'Freelance y Exterior',
    titulo: 'Calculadora de tarifa por hora para freelancers',
    tituloSeo: 'Tarifa por hora freelance: cuánto cobrar en 2026',
    descripcion: 'Calcula cuánto cobrar por hora y por día según el neto que quieres, tus gastos, aportes, impuestos y horas facturables, con su equivalente en USD.',
    vigencia: 'Valores de ejemplo consultados el 31/12/2026 (editables)',
    campos: [
      { id: 'moneda', etiqueta: 'Moneda de tus importes', tipo: 'select', valor: 1, opciones: [
        { valor: 1, texto: 'Euro (EUR)' },
        { valor: 2, texto: 'Peso uruguayo (UYU)' },
        { valor: 3, texto: 'Peso argentino (ARS)' },
        { valor: 4, texto: 'Peso mexicano (MXN)' },
        { valor: 5, texto: 'Peso colombiano (COP)' },
      ] },
      { id: 'netoMensual', etiqueta: 'Ingreso neto mensual deseado', tipo: 'number', valor: 2000, min: 0, paso: 0.01 },
      { id: 'gastos', etiqueta: 'Gastos fijos mensuales', tipo: 'number', valor: 200, min: 0, paso: 0.01 },
      { id: 'aportes', etiqueta: 'Aportes o cuota mensual', tipo: 'number', valor: 300, min: 0, paso: 0.01, ayuda: 'Ejemplo basado en la cuota de autónomos en España (tramo general 1).' },
      { id: 'impuesto', etiqueta: 'Impuesto efectivo sobre el beneficio (%)', tipo: 'number', valor: 20, min: 0, max: 99, paso: 0.1, ayuda: 'Por ejemplo, tu tipo medio de IRPF.' },
      { id: 'horasMes', etiqueta: 'Horas facturables por mes', tipo: 'number', valor: 100, min: 1, max: 744, paso: 1 },
      { id: 'mesesAnio', etiqueta: 'Meses facturables por año', tipo: 'number', valor: 11, min: 1, max: 12, paso: 0.5 },
      { id: 'cambioUsd', etiqueta: 'USD que equivalen a 1 unidad de tu moneda', tipo: 'number', valor: 1.1, min: 0.000001, paso: 0.000001, ayuda: 'Ejemplo EUR→USD. Si cambias de moneda, actualiza este valor.' },
    ],
    secciones: [
      {
        titulo: 'La fórmula',
        parrafos: [
          'Facturación anual = 12 × (neto mensual / (1 − impuesto) + gastos + aportes). La tarifa por hora es esa cifra dividida entre las horas mensuales por los meses facturables. La tarifa diaria supone 8 horas.',
          'Los gastos, los aportes y tu sueldo se cubren los 12 meses, aunque factures menos: las vacaciones y los parones ya quedan repartidos en la tarifa.',
        ],
      },
      {
        titulo: 'Cómo elegir los datos',
        parrafos: [
          'No todas las horas de trabajo se facturan: vender, administrar y formarse también ocupan tiempo.',
          'Como referencia para España, la base mínima del tramo general 1 es de 950,98 €: con un tipo de 31,5 % en 2026 la cuota es de 299,56 €, y con 31,6 % en 2027, de 300,51 €. En otros países, introduce tus propios aportes.',
          'El resultado es un mínimo sin IVA. El mercado, tu experiencia y el riesgo de cada proyecto pueden justificar una tarifa mayor.',
        ],
      },
    ],
    fuentes: [
      { nombre: 'Seguridad Social (España)', url: 'https://www.seg-social.es/' },
      { nombre: 'Agencia Tributaria: IRPF', url: 'https://sede.agenciatributaria.gob.es/' },
    ],
    faqs: [
      { pregunta: '¿Cuántas horas facturables debo poner?', respuesta: 'Las que realmente puedes cobrar. Si trabajas 160 horas al mes, es habitual que parte se vaya en tareas no facturables; revisa tus meses anteriores.' },
      { pregunta: '¿La tarifa incluye IVA?', respuesta: 'No. Si tu operación lleva IVA u otro impuesto al consumo, se suma aparte.' },
      { pregunta: '¿Puedo usarla fuera de España?', respuesta: 'Sí. Elige tu moneda, actualiza el tipo de cambio y reemplaza los aportes y el impuesto por los de tu país.' },
    ],
  },
];

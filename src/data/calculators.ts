import type { Categoria, CodigoPais } from './countries';

export type Campo = { id: string; etiqueta: string; ayuda?: string } & (
  | { tipo: 'number'; valor: number; min: number; max?: number; paso?: number }
  | { tipo: 'checkbox'; valor: boolean }
  | { tipo: 'select'; valor: number; opciones: { valor: number; texto: string }[] }
);

export interface Calculadora {
  slug: string;
  pais: CodigoPais;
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
];

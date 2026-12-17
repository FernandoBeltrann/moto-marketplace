import type { FaqItem } from '@/components/FaqAccordion';
import { respuestaCat } from '@/lib/financieras';

/**
 * Pasos y preguntas frecuentes de /motos-a-credito. Viven aquí para que
 * /llms.txt publique exactamente el mismo texto que la página (una sola fuente).
 * Todo sale de lo que ya dice «Así funciona»: no prometer nada (tasas, «sin
 * buró», plazos) que no esté ahí.
 */
export const CREDITO_STEPS = [
  {
    id: 'selecciona',
    title: '1. Selecciona tu moto',
    text: 'Elige tu moto nueva del catálogo y calcula una mensualidad estimada antes de aplicar.',
  },
  {
    id: 'aplica',
    title: '2. Aplica en línea',
    text: 'Llenas la solicitud digital y autorizas la consulta de tu historial crediticio. Un agente Finva te contacta por WhatsApp.',
  },
  {
    id: 'aprueba',
    title: '3. Recibe tu aprobación',
    text: 'La respuesta tarda desde 3 minutos hasta 24 horas, según la financiera. Si te rechazan, buscamos otra opción.',
  },
  {
    id: 'estrena',
    title: '4. Estrena tu moto',
    text: 'Pagas el enganche (si aplica), firmas tu contrato y recoges tu moto en la agencia, normalmente de 1 a 10 días hábiles después de aprobado.',
  },
] as const;

const BASE_FAQS: FaqItem[] = [
  {
    id: 'como-funciona',
    question: '¿Cómo funciona comprar una moto a crédito con MotoClick?',
    answer:
      'Eliges tu moto, llenas una solicitud en línea y Finva evalúa tu perfil e historial crediticio para asignarte la financiera aliada con mayor probabilidad de aprobarte. Un agente Finva te acompaña por WhatsApp hasta la entrega en la agencia.',
  },
  {
    id: 'buro',
    question: '¿Puedo sacar una moto a crédito si estoy en buró de crédito?',
    answer:
      'Sí, es posible. Un historial negativo en el buró no descarta automáticamente tu solicitud: evaluamos tu perfil completo y buscamos la financiera con mayor probabilidad de aprobarte. Si no calificas directamente, existe la opción de sumar un aval.',
  },
  {
    id: 'sin-enganche',
    question: '¿Puedo comprar una moto a crédito sin enganche?',
    answer:
      'Sí, dependiendo de la financiera y de tu perfil. Si priorizas no dar enganche, se ajusta la tasa o el plazo; si buscas la tasa más baja, normalmente se pide más enganche y documentación. Cuéntanos qué te importa más (enganche, tasa o mensualidad) y buscamos la mejor combinación.',
  },
  {
    id: 'requisitos',
    question: '¿Qué requisitos piden para una moto a crédito?',
    answer:
      'Siempre se requiere tu INE. Según la financiera y tu perfil, también pueden pedir comprobante de ingresos de los últimos 3 meses, comprobante de domicilio, referencias y datos de empleo. Si trabajas por tu cuenta o eres repartidor, los estados de cuenta son el comprobante más aceptado, y hay financieras que no piden comprobante de ingresos.',
  },
  {
    id: 'tiempos',
    question: '¿Cuánto tardan en aprobarme y entregarme la moto?',
    answer:
      'La aprobación tarda desde 3 minutos hasta 24 horas, según la financiera; los bancos suelen tardar más que las financieras no bancarias. La entrega es de 1 a 10 días hábiles después de la aprobación, según la financiera y el inventario de la agencia.',
  },
  {
    id: 'financieras',
    question: '¿MotoClick es una financiera? ¿Con quién trabajan?',
    answer:
      'No. MotoClick es la plataforma de Finva para financiar tu moto: evaluamos tu perfil y te conectamos con una financiera aliada, como HeyBanco, Santander, BBVA, Atrato, Maxikash, CrediToGo o Galgo. La aprobación final y los términos del crédito los define la financiera.',
  },
];

/**
 * Preguntas de /motos-a-credito. La del CAT se arma con las cifras vigentes de
 * lib/financieras.ts al momento de pintar la página (ISR), así nunca queda un
 * CAT vencido en la página, en el FAQPage ni en /llms.txt.
 */
export function creditoFaqs(now: Date): FaqItem[] {
  const cat: FaqItem = {
    id: 'cat',
    question: '¿Cuál es el CAT de una moto a crédito?',
    answer: respuestaCat(now),
  };
  // Antes de «¿MotoClick es una financiera?», que cierra la lista.
  return [...BASE_FAQS.slice(0, -1), cat, ...BASE_FAQS.slice(-1)];
}

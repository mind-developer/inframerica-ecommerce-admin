/** Linhas de item do relatório de vendas: rateio de valores e as colunas de cada linha. */
import {
  ORDER_STATUS_LABEL as STATUS_LABEL,
  PAYMENT_METHOD_LABEL as METODO_LABEL,
  SERVICE_TYPE_LABEL as SERVICO_LABEL,
} from '@/constants/labels';
import type { Customer } from '@/types/customers';
import type { Enrollment } from '@/types/enrollments';
import type { Order } from '@/types/orders';
import { formatDocument as formatDocumento } from '@/utils/format';
import type { ReportProduct } from './salesReport';

/**
 * Rateia `amount` entre as linhas proporcionalmente aos pesos (valor bruto de cada item), em centavos:
 * as N−1 primeiras cotas são arredondadas e a ÚLTIMA recebe o resíduo (achado M-2), então
 * `Σ cotas === amount` exatamente — R$ 10 em 3 itens iguais dá 3,33 + 3,33 + 3,34.
 * Sem base de rateio (pesos zerados), tudo vai para a última linha.
 */
export function prorate(amount: number, weights: number[]): number[] {
  const totalCents = Math.round(amount * 100);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const last = weights.length - 1;
  if (totalWeight <= 0) return weights.map((_, i) => (i === last ? totalCents / 100 : 0));
  let accumulated = 0;
  return weights.map((w, i) => {
    if (i === last) return (totalCents - accumulated) / 100;
    const cent = Math.round(totalCents * (w / totalWeight));
    accumulated += cent;
    return cent / 100;
  });
}

const BILLING_LABEL = { paying: 'Pagante', account_holder: 'Correntista-Mensalista', exempt: 'Isento' } as const;

interface LineArgs {
  p: Order;
  customer: Customer | undefined;
  item: ReportProduct;
  quantity: number;
  lineAmount: number;
  lineDiscount: number;
  students: Enrollment[];
  origin: string;
}

const ORDER_STATE: Record<Order['status'], string> = {
  paid: 'Confirmado',
  pending: 'Aguardando pagamento',
  failed: 'Não concluído',
  refunded: 'Cancelado',
};

/** Credits last 3 months from payment (domain/enrollmentRules), as a civil date. */
const creditValidity = (paidAt: string) => {
  const d = new Date(paidAt);
  d.setUTCMonth(d.getUTCMonth() + 3);
  return d.toISOString().slice(0, 10);
};

/** As colunas de uma linha de item do pedido, na ordem de `CSV_HEADER`. */
export function orderLineCells({ p, customer, item, quantity, lineAmount, lineDiscount, students, origin }: LineArgs) {
  const paid = p.status === 'paid';
  const method = p.paidAt ? METODO_LABEL[p.method] : '';
  // People of this line's course; a line without a known course takes them all.
  const known = p.items.some((i) => i.courseId === item.id);
  const people = known ? students.filter((m) => m.courseId === item.id) : students;
  const hasOpenCredit = paid && people.length < quantity;
  return [
    p.reference || p.id,
    customer?.email ?? '',
    p.createdAt,
    ORDER_STATE[p.status],
    STATUS_LABEL[p.status],
    'BRL',
    // Subtotal = valor da line antes do desconto; Total = depois.
    Math.round((lineAmount + lineDiscount) * 100) / 100,
    lineDiscount,
    lineAmount,
    customer?.name ?? '',
    customer ? formatDocumento(customer.document) : '',
    customer?.phone ?? '',
    method,
    p.couponCode ?? '',
    p.paidAt ?? '',
    item.title,
    item.price,
    quantity,
    'sapCode' in item ? (item.sapCode ?? '') : '',
    // Filled by the payment gateway when it is integrated; nothing is made up meanwhile.
    '',
    p.canceledAt ?? '',
    p.cancellationReason ?? '',
    p.status === 'refunded' ? 'Sim' : 'Não',
    p.status === 'refunded' ? (p.canceledAt ?? '') : '',
    '',
    1,
    '',
    lineAmount,
    method,
    `${origin}/pedidos?pedido=${p.id}`,
    customer?.billingTag ? BILLING_LABEL[customer.billingTag] : 'Pagante',
    SERVICO_LABEL[p.serviceType ?? 'training'],
    hasOpenCredit ? 'Sim' : 'Não',
    people.map((m) => `${m.personName}, ${formatDocumento(m.personCpf)}, ${m.personEmail}`).join(' | '),
    people.map((m) => m.linkedAt ?? m.updatedAt).join(' | '),
    paid && p.paidAt ? creditValidity(p.paidAt) : '',
  ];
}

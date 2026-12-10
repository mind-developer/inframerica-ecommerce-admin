/** Orders, from inframerica-ecommerce-api (one model with the storefront, ADR-0006). */
import 'server-only';
import type { Id } from '@/types/common';
import type { Order, OrderItem, OrderStatus, PaymentMethod, ServiceType } from '@/types/orders';
import { adminFind, adminRead, adminWrite } from './api/adminApi';

export interface ApiOrder {
  id: Id;
  number: string;
  customerId: Id;
  customerName: string;
  status: OrderStatus;
  method: PaymentMethod | null;
  serviceType: ServiceType;
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string | null;
  createdAt: string;
  paidAt: string | null;
  canceledAt: string | null;
  cancellationReason: string | null;
  seats: { courseId: Id; title: string; pricePaid: number }[];
}

/** One line per course, with its seat count; the description reads like the prototype's ("AVSEC — 2 vagas"). */
export function toOrder(o: ApiOrder): Order {
  const lines = new Map<Id, OrderItem & { title: string }>();
  for (const s of o.seats) {
    const line = lines.get(s.courseId) ?? { courseId: s.courseId, title: s.title, quantity: 0, unitPrice: s.pricePaid };
    line.quantity += 1;
    lines.set(s.courseId, line);
  }
  const items = [...lines.values()];
  return {
    id: o.id,
    customerId: o.customerId,
    customerName: o.customerName,
    description: items.map((i) => `${i.title} — ${i.quantity} ${i.quantity === 1 ? 'vaga' : 'vagas'}`).join(' + '),
    subtotal: o.subtotal,
    amount: o.total,
    // The gateway will tell the method; until then a pending order shows PIX.
    method: o.method ?? 'pix',
    status: o.status,
    reference: o.number,
    createdAt: o.createdAt,
    paidAt: o.paidAt,
    serviceType: o.serviceType,
    cancellationReason: o.cancellationReason ?? undefined,
    canceledAt: o.canceledAt,
    items: items.map(({ courseId, quantity, unitPrice }) => ({ courseId, quantity, unitPrice })),
    couponCode: o.couponCode,
    discountAmount: o.discount,
  };
}

const notFound = 'Pedido não encontrado';
const conflicts = {
  'not-paid': 'Só é possível cancelar com estorno pedidos com pagamento confirmado.',
  'not-pending': 'Este pedido não está aguardando pagamento.',
  'training-started': 'Pelo menos um treinamento deste pedido já foi iniciado ou concluído — cancelamento bloqueado.',
  'window-expired': 'Prazo de 7 dias após o pagamento expirado — cancelamento bloqueado.',
};

export const ordersService = {
  list: async () => (await adminRead<ApiOrder[]>('/admin/orders')).map(toOrder),

  get: async (id: Id) => {
    const o = await adminFind<ApiOrder>(`/admin/orders/${encodeURIComponent(id)}`);
    return o ? toOrder(o) : null;
  },

  /** Confirms or fails a pending payment, or refunds a paid order (the API releases its seats). */
  setStatus: async (id: Id, status: 'paid' | 'failed' | 'refunded', reason?: string) => {
    const o = await adminWrite<ApiOrder>(`/admin/orders/${id}/status`, 'PATCH', {
      body: { status, reason },
      conflicts,
      notFound,
    });
    if (!o) throw new Error('Resposta vazia da API');
    return toOrder(o);
  },
};

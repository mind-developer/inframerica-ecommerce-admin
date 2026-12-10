'use server';

import { isFull, withOccupancy } from '@/domain/cohorts';
import { linkBlockReason } from '@/domain/enrollmentLink';
import { adminCancelBlockReason } from '@/domain/enrollmentRules';
import { studentsOfOrder } from '@/domain/orderCourses';
import { adminMutation } from '@/features/auth/server';
import { cohortsService } from '@/services/cohorts.service';
import { coursesService } from '@/services/courses.service';
import { getCustomer } from '@/services/customers.service';
import { listEnrollments, setEnrollmentCohort } from '@/services/enrollments.service';
import { ordersService } from '@/services/orders.service';
import type { ActionResult } from '@/types/common';

const fail = (error: string) => ({ ok: false as const, error });

async function studentsOf(orderId: string) {
  const order = await ordersService.get(orderId);
  if (!order) throw new Error('Pedido não encontrado');
  const [courses, enrollments, customer] = await Promise.all([
    coursesService.list(),
    listEnrollments(),
    getCustomer(order.customerId),
  ]);
  const customers = customer ? [customer] : [];
  return { order, students: studentsOfOrder(order, courses, enrollments, customers), customer };
}

/**
 * Cancels with a refund: same 7-day / training-started / paid rules as the customer area, checked here
 * to explain the block and again by the API, which also releases the order's seats.
 */
export async function cancelOrder(orderId: string, reason: string): Promise<ActionResult<{ email: string | null }>> {
  if (!reason.trim()) return fail('Informe a justificativa antes de confirmar.');
  const { order, students, customer } = await studentsOf(orderId);
  const blocked = adminCancelBlockReason({
    anyStudentStarted: students.some((m) => m.status === 'in_progress' || m.status === 'completed'),
    paidAtIso: order.paidAt,
    isCanceled: order.status === 'refunded',
    isPaid: order.status === 'paid',
  });
  if (blocked) return fail(blocked);
  return adminMutation('orders', ['orders', 'enrollments'], async () => {
    await ordersService.setStatus(orderId, 'refunded', reason.trim());
    return { email: customer?.email ?? null };
  });
}

/** Links a student to a cohort or unlinks them (null), with a mandatory reason and the 15-day rule. */
export async function setStudentCohort(
  enrollmentId: string,
  cohortId: string | null,
  reason: string,
): Promise<ActionResult<unknown>> {
  if (!reason.trim()) return fail('Informe a justificativa antes de confirmar.');
  const enrollments = await listEnrollments();
  const enrollment = enrollments.find((e) => e.id === enrollmentId);
  if (!enrollment) return fail('Matrícula não encontrada.');
  const blocked = linkBlockReason(enrollment);
  if (blocked) return fail(blocked);
  if (cohortId && cohortId !== enrollment.cohortId) {
    const cohort = withOccupancy(await cohortsService.list(), enrollments).find((c) => c.id === cohortId);
    if (!cohort) return fail('Turma não encontrada.');
    if (isFull(cohort)) return fail('Esta turma não tem vagas livres.');
  }
  return adminMutation('orders', ['enrollments'], () => setEnrollmentCohort(enrollmentId, cohortId, 'orders'));
}

/**
 * Confirms a pending payment by hand: stands in for the payment gateway until it is integrated.
 * The API refuses an order that isn't pending.
 */
export async function confirmPayment(orderId: string): Promise<ActionResult<unknown>> {
  const order = await ordersService.get(orderId);
  if (!order) return fail('Pedido não encontrado.');
  if (order.status !== 'pending') return fail('Este pedido não está aguardando pagamento.');
  return adminMutation('orders', ['orders', 'enrollments'], () => ordersService.setStatus(orderId, 'paid'));
}

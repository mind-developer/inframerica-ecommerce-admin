/** Students ("matrículas"), from inframerica-ecommerce-api: the seats of the orders that have a person. */
import 'server-only';
import type { Id } from '@/types/common';
import type { Enrollment, EnrollmentStatus } from '@/types/enrollments';
import { adminRead, adminWrite } from './api/adminApi';

const notFound = 'Matrícula não encontrada';

const row = (e: Enrollment | null): Enrollment => {
  if (!e) throw new Error('Resposta vazia da API');
  return e;
};

export const listEnrollments = () => adminRead<Enrollment[]>('/admin/enrollments');

/** Students of a cohort, by name. */
export const listEnrollmentsByCohort = (cohortId: Id) =>
  adminRead<Enrollment[]>(`/admin/enrollments?cohortId=${encodeURIComponent(cohortId)}`);

/** Moves the student through the course. Completion is stamped by the API (it enables the certificate). */
export const updateEnrollmentStatus = async (id: Id, status: EnrollmentStatus) =>
  row(await adminWrite<Enrollment>(`/admin/enrollments/${id}/status`, 'PATCH', { body: { status }, notFound }));

/**
 * Links (or, with null, unlinks) the student to a cohort. `from` picks the screen's permission:
 * the cohorts screen or the orders screen. The API applies the 15-day rule and the cohort's room.
 */
export async function setEnrollmentCohort(id: Id, cohortId: Id | null, from: 'cohorts' | 'orders' = 'cohorts') {
  const path = from === 'orders' ? `/admin/orders/enrollments/${id}/cohort` : `/admin/enrollments/${id}/cohort`;
  return row(await adminWrite<Enrollment>(path, 'PATCH', { body: { cohortId }, notFound }));
}

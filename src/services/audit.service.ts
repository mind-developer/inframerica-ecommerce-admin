/** The audit log (2.13), read from inframerica-ecommerce-api. Entries are written by the API itself. */
import 'server-only';
import type { AuditPage } from '@/types/audit';
import { adminRead } from './api/adminApi';

export interface AuditFilters {
  adminId: string | null;
  resource: string | null;
  outcome: string | null;
  from: string | null;
  to: string | null;
  page: number;
}

export function listAuditPage(filters: AuditFilters) {
  const query = new URLSearchParams({ page: String(filters.page) });
  for (const key of ['adminId', 'resource', 'outcome', 'from', 'to'] as const) {
    const value = filters[key];
    if (value) query.set(key, value);
  }
  return adminRead<AuditPage>(`/admin/audit?${query}`);
}

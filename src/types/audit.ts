export type AuditOutcome = 'ok' | 'refused' | 'error';

/** One change made in the panel, as the API logs it (2.13). */
export interface AuditEntry {
  id: string;
  createdAt: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  resource: string;
  method: string;
  /** Route pattern, e.g. `/api/v1/admin/orders/:id/status`. */
  route: string;
  targetId: string | null;
  outcome: AuditOutcome;
  statusCode: number;
  payload: unknown;
}

export interface AuditPage {
  items: AuditEntry[];
  total: number;
  page: number;
  pageSize: number;
}

import { parseAsInteger, parseAsString, parseAsStringLiteral } from 'nuqs/server';

/** The log's URL state: the server reads it to ask the API for the right page. */
export const auditListParams = {
  adminId: parseAsString,
  resource: parseAsString,
  outcome: parseAsStringLiteral(['ok', 'refused', 'error'] as const),
  from: parseAsString,
  to: parseAsString,
  page: parseAsInteger.withDefault(1),
};

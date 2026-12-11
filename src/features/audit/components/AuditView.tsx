'use client';

import { useQueryStates } from 'nuqs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { SCREENS } from '@/constants/access';
import { AuditFilters, OUTCOME } from './AuditFilters';
import type { AuditEntry, AuditPage } from '@/types/audit';
import { formatDateTime } from '@/utils/format';
import { describeAction } from '../utils/auditAction';
import { auditListParams } from '../utils/auditListParams';

const screenLabel = (resource: string) => SCREENS.find((s) => s.resource === resource)?.label ?? resource;
/** The audit log: every change made in the panel, newest first. */
export function AuditView({ result }: { result: AuditPage }) {
  // `shallow: false`: filters and page live on the server, each change asks the API again.
  const [params, setParams] = useQueryStates(auditListParams, { history: 'replace', shallow: false });
  const { items, total, page, pageSize } = result;
  const filtered = Boolean(params.adminId || params.resource || params.outcome || params.from || params.to);
  const set = (patch: Partial<typeof params>) => void setParams({ ...patch, page: null });
  const filteredAdmin = params.adminId ? items.find((e) => e.adminId === params.adminId) : undefined;
  return (
    <>
      <PageHeader
        title="Auditoria"
        subtitle={`${total} ${total === 1 ? 'ação registrada' : 'ações registradas'} · quem alterou o quê no painel`}
      />
      <div className="mb-5">
        <AuditFilters params={params} set={set} />
        {params.adminId && (
          <p className="mt-3 text-sm text-muted-foreground">
            Só as ações de <strong className="text-foreground">{filteredAdmin?.adminName ?? 'um usuário'}</strong>.{' '}
            <Button variant="ghost" size="sm" onClick={() => set({ adminId: null })}>
              Ver de todos
            </Button>
          </p>
        )}
      </div>
      {items.length === 0 ? (
        <EmptyState title={filtered ? 'Nenhuma ação encontrada.' : 'Nenhuma ação registrada ainda.'} />
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <THead>
              <tr>
                <TH>Quando</TH>
                <TH>Quem</TH>
                <TH>Ação</TH>
                <TH>Aba</TH>
                <TH>Resultado</TH>
                <TH>Detalhes</TH>
              </tr>
            </THead>
            <TBody>
              {items.map((e) => (
                <AuditRow key={e.id} entry={e} onAdmin={() => set({ adminId: e.adminId })} />
              ))}
            </TBody>
          </Table>
        </div>
      )}
      <Pagination page={page} pageSize={pageSize} total={total} onChange={(p) => void setParams({ page: p })} />
    </>
  );
}

function AuditRow({ entry: e, onAdmin }: { entry: AuditEntry; onAdmin: () => void }) {
  const outcome = OUTCOME[e.outcome];
  return (
    <TR>
      <TD className="whitespace-nowrap">{formatDateTime(e.createdAt)}</TD>
      <TD>
        <button
          type="button"
          className="text-left hover:underline"
          onClick={onAdmin}
          title="Ver só as ações deste usuário"
        >
          <span className="font-medium text-foreground">{e.adminName}</span>
          <span className="block text-xs text-muted-foreground">{e.adminEmail}</span>
        </button>
      </TD>
      <TD>
        {describeAction(e)}
        {e.targetId && <span className="block font-mono text-xs text-muted-foreground">{e.targetId}</span>}
      </TD>
      <TD>{screenLabel(e.resource)}</TD>
      <TD>
        <Badge tone={outcome.tone} title={`HTTP ${e.statusCode}`}>
          {outcome.label}
        </Badge>
      </TD>
      <TD>
        {e.payload !== null && (
          <details>
            <summary className="cursor-pointer text-xs text-muted-foreground">Ver dados enviados</summary>
            <pre className="mt-2 max-h-60 max-w-md overflow-auto rounded-md bg-muted/40 p-2 text-xs">
              {JSON.stringify(e.payload, null, 2)}
            </pre>
          </details>
        )}
      </TD>
    </TR>
  );
}

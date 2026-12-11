import type { Tone } from '@/components/ui/Badge';
import { Field } from '@/components/ui/Field';
import { FilterBox } from '@/components/ui/FilterBox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SCREENS } from '@/constants/access';
import type { AuditOutcome } from '@/types/audit';

export const OUTCOME: Record<AuditOutcome, { label: string; tone: Tone }> = {
  ok: { label: 'Concluída', tone: 'success' },
  refused: { label: 'Recusada', tone: 'warning' },
  error: { label: 'Erro', tone: 'danger' },
};

const SCREEN_OPTIONS = SCREENS.filter((s) => s.resource !== 'audit' && s.resource !== 'dashboard').map((s) => ({
  value: s.resource,
  label: s.label,
}));

interface Filters {
  adminId: string | null;
  resource: string | null;
  outcome: AuditOutcome | null;
  from: string | null;
  to: string | null;
}

/** Screen, outcome and period of the audit log. */
export function AuditFilters({ params, set }: { params: Filters; set: (patch: Partial<Filters>) => void }) {
  return (
    <FilterBox
      active={Boolean(params.resource || params.outcome || params.from || params.to)}
      onClear={() => set({ resource: null, outcome: null, from: null, to: null })}
    >
      <Field id="audit-resource" label="Aba">
        <Select
          id="audit-resource"
          placeholder="Todas"
          options={SCREEN_OPTIONS}
          value={params.resource ?? ''}
          onChange={(e) => set({ resource: e.target.value || null })}
        />
      </Field>
      <Field id="audit-outcome" label="Resultado">
        <Select
          id="audit-outcome"
          placeholder="Todos"
          options={Object.entries(OUTCOME).map(([value, { label }]) => ({ value, label }))}
          value={params.outcome ?? ''}
          onChange={(e) => set({ outcome: (e.target.value || null) as AuditOutcome | null })}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id="audit-from" label="De">
          <Input
            id="audit-from"
            type="date"
            value={params.from ?? ''}
            onChange={(e) => set({ from: e.target.value || null })}
          />
        </Field>
        <Field id="audit-to" label="Até">
          <Input
            id="audit-to"
            type="date"
            value={params.to ?? ''}
            onChange={(e) => set({ to: e.target.value || null })}
          />
        </Field>
      </div>
    </FilterBox>
  );
}

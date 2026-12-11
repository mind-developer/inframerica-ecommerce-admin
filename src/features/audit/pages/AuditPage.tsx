import { createLoader, type SearchParams } from 'nuqs/server';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { requireScreen } from '@/features/auth/server';
import { listAuditPage } from '@/services/audit.service';
import { AuditView } from '../components/AuditView';
import { auditListParams } from '../utils/auditListParams';

const loadParams = createLoader(auditListParams);

export function AuditPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuditContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuditContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireScreen('audit');
  const result = await listAuditPage(await loadParams(searchParams));
  return <AuditView result={result} />;
}

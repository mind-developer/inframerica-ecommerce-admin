import type { Metadata } from 'next';
import type { SearchParams } from 'nuqs/server';
import { AuditPage } from '@/features/audit/server';

export const metadata: Metadata = { title: 'Auditoria' };

export default function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <AuditPage searchParams={searchParams} />;
}

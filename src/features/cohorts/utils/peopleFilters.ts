import type { Enrollment, EnrollmentStatus } from '@/types/enrollments';
import { onlyDigits } from '@/utils/format';

export interface PeopleFilterValues {
  nome: string;
  cpf: string;
  /** Buying customer: its id, or its name on records without one. */
  empresa: string | null;
  status: EnrollmentStatus | null;
}

const plain = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

const companyOf = (m: Enrollment) => m.customerId ?? m.customerName;

/** The companies that bought the seats of these people, for the filter (concessionaires are customers). */
export const companiesOf = (people: Enrollment[]) =>
  [...new Map(people.map((m) => [companyOf(m), m.customerName])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

/** Name (no case, no accents), CPF (with or without its mask), buying company and status (#65). */
export function filterPeople(people: Enrollment[], { nome, cpf, empresa, status }: PeopleFilterValues) {
  const name = plain(nome);
  const digits = onlyDigits(cpf);
  return people.filter(
    (m) =>
      (!name || plain(m.personName).includes(name)) &&
      (!digits || onlyDigits(m.personCpf).includes(digits)) &&
      (!empresa || companyOf(m) === empresa) &&
      (!status || m.status === status),
  );
}

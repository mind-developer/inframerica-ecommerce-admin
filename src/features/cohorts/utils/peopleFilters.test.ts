import type { Enrollment } from '@/types/enrollments';
import { companiesOf, filterPeople } from './peopleFilters';

const person = (id: string, over: Partial<Enrollment>) =>
  ({ id, personName: 'Ana', personCpf: '', customerName: 'Gol', status: 'enrolled', ...over }) as Enrollment;
const people = [
  person('a', {
    personName: 'João Conceição',
    personCpf: '123.456.789-00',
    customerId: 'cli-1',
    customerName: 'LATAM',
  }),
  person('b', { personName: 'Maria', personCpf: '98765432100', status: 'completed' }),
];
const none = { nome: '', cpf: '', empresa: null, status: null };
const ids = (patch: object) => filterPeople(people, { ...none, ...patch }).map((p) => p.id);

describe('filterPeople (#65)', () => {
  it('shows everyone without filters', () => expect(ids({})).toEqual(['a', 'b']));

  it('finds names ignoring case and accents', () => {
    expect(ids({ nome: ' joao conceicao ' })).toEqual(['a']);
    expect(ids({ nome: 'CONCEIÇÃO' })).toEqual(['a']);
  });

  it('finds the CPF typed with or without its mask', () => {
    expect(ids({ cpf: '123.456' })).toEqual(['a']);
    expect(ids({ cpf: '123456789' })).toEqual(['a']);
    expect(ids({ cpf: '987.654.321-00' })).toEqual(['b']);
  });

  it('filters by the buying company and status, together', () => {
    expect(ids({ empresa: 'cli-1' })).toEqual(['a']);
    expect(ids({ empresa: 'Gol' })).toEqual(['b']);
    expect(ids({ status: 'completed' })).toEqual(['b']);
    expect(ids({ empresa: 'cli-1', status: 'completed' })).toEqual([]);
  });
});

describe('companiesOf', () => {
  it('lists each buying company once, by name', () => {
    expect(companiesOf([...people, person('c', { customerId: 'cli-1', customerName: 'LATAM' })])).toEqual([
      { value: 'Gol', label: 'Gol' },
      { value: 'cli-1', label: 'LATAM' },
    ]);
  });
});

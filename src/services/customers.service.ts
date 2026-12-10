/** Customers, from inframerica-ecommerce-api. */
import 'server-only';
import type { Customer, CustomerInput, BillingTag } from '@/types/customers';
import type { Page } from '@/types/common';
import { adminFind, adminRead, adminWrite } from './api/adminApi';

const notFound = 'Cliente não encontrado';
const conflicts = {
  'email-taken': 'Já existe um cliente com este email',
  'cnpj-taken': 'Já existe um cliente com este CNPJ',
};

/** One page of the Clientes list, filtered by the API like the screen asks (search box and billing tag). */
export function listCustomers({ q, tag, page }: { q: string; tag: BillingTag | null; page: number }) {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (tag) query.set('tag', tag);
  if (page > 1) query.set('page', String(page));
  return adminRead<Page<Customer>>(`/admin/customers${query.size ? `?${query}` : ''}`);
}

/** Customers to pick from in a select (the newest 100; the API caps a page there). */
/** Every customer, page by page (the API answers at most 100 a page): for orders, the dashboard and payment links. */
export async function listAllCustomers(): Promise<Customer[]> {
  const all: Customer[] = [];
  for (let page = 1; ; page += 1) {
    const r = await adminRead<Page<Customer>>(`/admin/customers?pageSize=100&page=${page}`);
    all.push(...r.items);
    if (r.page < page || all.length >= r.total || r.items.length === 0) return all;
  }
}

export const listCustomerOptions = async () => (await adminRead<Page<Customer>>('/admin/customers?pageSize=100')).items;

/** One customer, for `?id=` links that may point off the current page. */
export const getCustomer = (id: string) => adminFind<Customer>(`/admin/customers/${encodeURIComponent(id)}`);

export const updateCustomer = (id: string, values: CustomerInput) =>
  adminWrite(`/admin/customers/${id}`, 'PATCH', { body: values, conflicts, notFound });

export const mailPasswordLink = (id: string) =>
  adminWrite(`/admin/customers/${id}/password-email`, 'POST', { notFound });

export async function createPasswordLink(id: string) {
  const body = await adminWrite<{ url: string }>(`/admin/customers/${id}/password-link`, 'POST', { notFound });
  return body?.url ?? '';
}

export const removeCustomer = (id: string) => adminWrite(`/admin/customers/${id}`, 'DELETE', { notFound });

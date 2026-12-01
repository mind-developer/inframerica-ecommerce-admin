import 'server-only';
import { getCustomer, listCustomerOptions } from '@/services/customers.service';
import type { Coupon } from '@/types/coupons';
import type { Customer } from '@/types/customers';

/** Real customers for targeted coupons: the select's options plus any a coupon points to beyond them. */
export async function getCouponCustomers(coupons: Coupon[]): Promise<Customer[]> {
  const options = await listCustomerOptions();
  const known = new Set(options.map((c) => c.id));
  const missing = [
    ...new Set(coupons.flatMap((c) => (c.customerId && !known.has(c.customerId) ? [c.customerId] : []))),
  ];
  const extra = await Promise.all(missing.map(getCustomer));
  return [...options, ...extra.filter((c): c is Customer => c !== null)];
}

import 'server-only';
import { listAllCustomers } from '@/services/customers.service';

/** Every customer, for orders, the dashboard and payment links. Read per request: it needs the admin's API token. */
export const getCustomers = () => listAllCustomers();

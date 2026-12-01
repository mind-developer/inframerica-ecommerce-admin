import 'server-only';
import { couponsService } from '@/services/coupons.service';

/** Every coupon. Read per request: it needs the admin's API token. */
export const getCoupons = () => couponsService.list();

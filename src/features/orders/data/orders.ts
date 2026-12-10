import 'server-only';
import { ordersInSector, sectorOf } from '@/domain/sectorScope';
import { getCourses } from '@/features/courses/server';
import { ordersService } from '@/services/orders.service';
import type { AdminSessionUser } from '@/types/auth';

/** Orders arrive from the store all the time. Read per request: it needs the admin's API token. */
export const getOrders = () => ordersService.list();

/** The orders this admin may see: those with a course of their sector, unless they see every sector (#49). */
export async function getSectorOrders(admin: AdminSessionUser) {
  const [orders, courses] = await Promise.all([getOrders(), getCourses()]);
  return ordersInSector(orders, courses, sectorOf(admin));
}

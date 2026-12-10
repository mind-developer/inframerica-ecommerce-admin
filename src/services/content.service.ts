/** CMS content and store settings, from inframerica-ecommerce-api. Section patches merge there. */
import 'server-only';
import type { SiteContent, SiteContentInput } from '@/types/content';
import type { OrderSettings } from '@/types/orderSettings';
import type { StoreSettings } from '@/types/settings';
import { adminRead, adminWrite } from './api/adminApi';

const notFound = 'Conteúdo não encontrado';

/** A write always answers the document. */
const doc = <T>(value: T | null): T => {
  if (!value) throw new Error('Resposta vazia da API');
  return value;
};

export const getSiteContent = () => adminRead<SiteContent>('/admin/site-content');

/** Banners go to their own route (their own permission); the other sections are merged by the API. */
export async function updateSiteContent(patch: Partial<SiteContentInput>): Promise<SiteContent> {
  const { banners, ...sections } = patch;
  let result: SiteContent | null = null;
  if (banners)
    result = await adminWrite<SiteContent>('/admin/site-content/banners', 'PUT', { body: { banners }, notFound });
  if (Object.keys(sections).length || !banners)
    result = await adminWrite<SiteContent>('/admin/site-content', 'PATCH', { body: sections, notFound });
  return doc(result);
}

export const resetSiteContent = async () =>
  doc(await adminWrite<SiteContent>('/admin/site-content/reset', 'POST', { notFound }));

export const getStoreSettings = () => adminRead<StoreSettings>('/admin/store-settings');

export const updateStoreSettings = async (patch: Partial<StoreSettings>) =>
  doc(await adminWrite<StoreSettings>('/admin/store-settings', 'PATCH', { body: patch, notFound }));

export const getOrderSettings = () => adminRead<OrderSettings>('/admin/order-settings');

export const updateOrderSettings = async (patch: Partial<OrderSettings>) =>
  doc(await adminWrite<OrderSettings>('/admin/order-settings', 'PATCH', { body: patch, notFound }));

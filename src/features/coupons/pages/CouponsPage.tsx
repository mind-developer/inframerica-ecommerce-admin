import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { requireScreen } from '@/features/auth/server';
import { getCourses } from '@/features/courses/server';
import { CouponsView } from '../components/CouponsView';
import { getCouponCustomers } from '../data/couponCustomers';
import { getCoupons } from '../data/coupons';

export function CouponsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CouponsContent />
    </Suspense>
  );
}

async function CouponsContent() {
  await requireScreen('coupons');
  const [coupons, courses] = await Promise.all([getCoupons(), getCourses()]);
  const customers = await getCouponCustomers(coupons);
  return <CouponsView coupons={coupons} courses={courses} customers={customers} />;
}

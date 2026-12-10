'use client';

import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useServerAction } from '@/components/ui/useServerAction';
import { confirmPayment } from '../actions/orderActions';

/** Manual confirmation of a pending payment, until the gateway confirms it on its own. */
export function ConfirmPaymentButton({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const { pending, run } = useServerAction();
  return (
    <Button disabled={pending} onClick={() => run(() => confirmPayment(orderId), 'Pagamento confirmado.', onDone)}>
      <CheckCircle2 aria-hidden className="size-4" /> Confirmar pagamento
    </Button>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { KhaltiLookupResponse } from '@/types';
import { useCart } from '@/hooks/useCart';

export default function PaymentVerify() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<'verifying' | 'done'>('verifying');

  useEffect(() => {
    const pidx = searchParams.get('pidx');

    if (!pidx) {
      toast.error('Missing payment reference. Please contact support.');
      navigate('/payment/failure', { replace: true });
      return;
    }

    async function verify() {
      try {
        const res = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pidx }),
        });

        const data = await res.json() as KhaltiLookupResponse & { detail?: string };

        if (!res.ok) {
          const msg = import.meta.env.DEV ? JSON.stringify(data) : (data.detail ?? 'Verification failed');
          toast.error(msg);
          navigate('/payment/failure', { replace: true, state: { reason: msg } });
          return;
        }

        if (data.status === 'Completed') {
          clearCart();
          navigate('/payment/success', {
            replace: true,
            state: {
              transactionId: data.transaction_id,
              amount: data.total_amount,
              pidx: data.pidx,
            },
          });
        } else {
          navigate('/payment/failure', {
            replace: true,
            state: { reason: `Payment status: ${data.status}` },
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error during verification';
        toast.error(import.meta.env.DEV ? msg : 'Verification error. Please contact support.');
        navigate('/payment/failure', { replace: true, state: { reason: msg } });
      } finally {
        setStatus('done');
      }
    }

    verify();
  }, [searchParams, navigate, clearCart]);

  return (
    <div className="container py-24 flex flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-lg font-medium">Verifying your payment…</p>
      <p className="text-sm text-muted-foreground">Please wait, do not close this tab.</p>
      {status === 'done' && null}
    </div>
  );
}

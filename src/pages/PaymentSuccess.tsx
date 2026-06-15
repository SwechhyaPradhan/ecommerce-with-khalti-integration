import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatNPR } from '@/lib/utils';

interface LocationState {
  transactionId: string | null;
  amount: number;  // in paisa
  pidx: string;
}

export default function PaymentSuccess() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  const nprAmount = state?.amount ? state.amount / 100 : null;

  return (
    <div className="container py-16 flex flex-col items-center">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
          <div>
            <h1 className="text-2xl font-bold">Payment Successful!</h1>
            <p className="text-muted-foreground mt-1">Thank you for your order.</p>
          </div>

          {state && (
            <>
              <Separator />
              <div className="text-sm space-y-2 text-left">
                {nprAmount && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount paid</span>
                    <span className="font-semibold">{formatNPR(nprAmount)}</span>
                  </div>
                )}
                {state.transactionId && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID</span>
                    <span className="font-mono text-xs">{state.transactionId}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment ref</span>
                  <span className="font-mono text-xs">{state.pidx}</span>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <Button asChild>
              <Link to="/products">Continue Shopping</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">Go Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

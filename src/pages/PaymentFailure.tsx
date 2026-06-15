import { useLocation, Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface LocationState {
  reason?: string;
}

export default function PaymentFailure() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  return (
    <div className="container py-16 flex flex-col items-center">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <XCircle className="h-16 w-16 text-destructive mx-auto" />
          <div>
            <h1 className="text-2xl font-bold">Payment Failed</h1>
            <p className="text-muted-foreground mt-1">
              {state?.reason ?? 'Your payment could not be processed.'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button asChild>
              <Link to="/checkout">Try Again</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/products">Continue Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

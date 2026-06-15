import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form';
import { useCart } from '@/hooks/useCart';
import { formatNPR, toNPR, toKhaltiPaisa } from '@/lib/utils';
import type { PaymentInitiateResponse } from '@/types';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  phone: z
    .string()
    .min(10, 'Phone must be at least 10 digits')
    .regex(/^\+?[0-9\s-]+$/, 'Enter a valid phone number'),
  address: z.string().min(10, 'Please enter your full delivery address'),
});

type CheckoutFormData = z.infer<typeof schema>;

export default function Checkout() {
  const { state, totalNPR } = useCart();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', address: '' },
  });

  if (state.items.length === 0) {
    return (
      <div className="container py-16 text-center space-y-4">
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Button asChild><Link to="/products">Continue shopping</Link></Button>
      </div>
    );
  }

  async function onSubmit(data: CheckoutFormData) {
    setPaying(true);
    try {
      const orderId = `ORDER-${Date.now()}`;
      const amountPaisa = toKhaltiPaisa(totalNPR);

      const res = await fetch('/api/initiate-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountPaisa,
          purchase_order_id: orderId,
          purchase_order_name: `ShopNepal Order #${orderId}`,
          customer_info: {
            name: data.name,
            email: data.email,
            phone: data.phone.replace(/\D/g, ''),
          },
        }),
      });

      const json = await res.json() as PaymentInitiateResponse & { detail?: string; error?: string };

      if (!res.ok) {
        const message = import.meta.env.DEV
          ? JSON.stringify(json)
          : (json.detail ?? json.error ?? 'Payment initiation failed. Please try again.');
        toast.error(message);
        return;
      }

      // Redirect to Khalti's hosted payment page
      window.location.href = json.payment_url;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      toast.error(import.meta.env.DEV ? message : 'Something went wrong. Please try again.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="container py-10">
      <Button variant="ghost" className="mb-6" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>

      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Delivery form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Delivery Information</CardTitle></CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl><Input placeholder="Ram Prasad Sharma" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl><Input type="email" placeholder="ram@example.com" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl><Input type="tel" placeholder="98XXXXXXXX" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Street, Tole, Ward No., City, District" rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" size="lg" className="w-full" disabled={paying}>
                    {paying && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Pay {formatNPR(totalNPR)} with Khalti
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Order summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {state.items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between text-sm">
                  <span className="line-clamp-1 flex-1 mr-2">
                    {product.title} <span className="text-muted-foreground">×{quantity}</span>
                  </span>
                  <span className="font-medium flex-shrink-0">{formatNPR(toNPR(product.price) * quantity)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>
                <span>{formatNPR(totalNPR)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatNPR(totalNPR)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

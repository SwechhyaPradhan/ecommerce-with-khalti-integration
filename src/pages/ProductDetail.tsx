import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/useCart';
import { formatNPR, toNPR } from '@/lib/utils';
import type { Product } from '@/types';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`https://dummyjson.com/products/${id}`, { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error(`Product not found (${r.status})`);
        return r.json() as Promise<Product>;
      })
      .then(data => { setProduct(data); setSelectedImage(0); })
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="container py-10 grid md:grid-cols-2 gap-10">
        <Skeleton className="aspect-square rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-40" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-16 text-center space-y-4">
        <p className="text-destructive">{error ?? 'Product not found'}</p>
        <Button variant="outline" asChild><Link to="/products">Back to products</Link></Button>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];

  return (
    <div className="container py-10">
      <Button variant="ghost" asChild className="mb-6">
        <Link to="/products"><ArrowLeft className="h-4 w-4 mr-2" />Back</Link>
      </Button>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div className="space-y-3">
          <div className="aspect-square rounded-xl overflow-hidden bg-muted">
            <img src={images[selectedImage]} alt={product.title} className="w-full h-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <Badge variant="secondary" className="capitalize mb-2">{product.category}</Badge>
            <h1 className="text-2xl font-bold">{product.title}</h1>
            {product.brand && <p className="text-muted-foreground text-sm mt-1">by {product.brand}</p>}
          </div>

          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{product.rating?.toFixed(1)}</span>
          </div>

          <div>
            <p className="text-3xl font-bold">{formatNPR(toNPR(product.price))}</p>
            {product.discountPercentage && product.discountPercentage > 0 && (
              <p className="text-sm text-muted-foreground">
                Original: <span className="line-through">{formatNPR(Math.round(toNPR(product.price) / (1 - product.discountPercentage / 100)))}</span>
                {' '}<Badge variant="destructive" className="text-xs">{Math.round(product.discountPercentage)}% off</Badge>
              </p>
            )}
          </div>

          <Separator />

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 text-sm">
            <span className={product.stock > 0 ? 'text-green-600 font-medium' : 'text-destructive font-medium'}>
              {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
            </span>
          </div>

          <Button
            size="lg"
            className="w-full md:w-auto"
            disabled={product.stock === 0}
            onClick={() => { addItem(product); toast.success(`${product.title} added to cart`); }}
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Add to cart
          </Button>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/hooks/useCart';
import { formatNPR, toNPR } from '@/lib/utils';
import type { Product } from '@/types';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    addItem(product);
    toast.success(`${product.title} added to cart`);
  }

  return (
    <Link to={`/product/${product.id}`}>
      <Card className="h-full flex flex-col hover:shadow-md transition-shadow cursor-pointer group">
        <div className="relative overflow-hidden rounded-t-lg aspect-square bg-muted">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {product.stock === 0 && (
            <Badge variant="destructive" className="absolute top-2 left-2">Out of stock</Badge>
          )}
        </div>

        <CardContent className="flex-1 p-4">
          <Badge variant="secondary" className="text-xs mb-2 capitalize">{product.category}</Badge>
          <h3 className="font-medium text-sm line-clamp-2 leading-snug">{product.title}</h3>
          <p className="mt-2 font-bold text-base">{formatNPR(toNPR(product.price))}</p>
        </CardContent>

        <CardFooter className="p-4 pt-0">
          <Button
            className="w-full"
            size="sm"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to cart
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}

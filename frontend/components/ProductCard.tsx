import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";

interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  price: number;
  category?: string;
  potency_percentage?: number;
  stock_count: number;
  image_url?: string;
}

export function ProductCard({ product }: { product: ProductSummary }) {
  const inStock = product.stock_count > 0;

  return (
    <Link href={`/products/${product.slug}`} className="product-card group">
      <div className="aspect-square bg-border/30 relative overflow-hidden">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package size={48} className="text-border" />
          </div>
        )}
        {product.potency_percentage && (
          <span className="absolute top-3 left-3 bg-ink text-cream text-xs px-2 py-1 font-medium tracking-wide">
            {product.potency_percentage}% extrakt
          </span>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-cream/70 flex items-center justify-center">
            <span className="text-muted text-sm font-medium tracking-widest uppercase">Slutsåld</span>
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        {product.category && (
          <p className="text-xs text-gold tracking-[0.2em] uppercase font-medium mb-2">
            {product.category}
          </p>
        )}
        <h3 className="font-serif text-xl mb-1.5 group-hover:text-gold transition-colors leading-tight">
          {product.name}
        </h3>
        {product.tagline && (
          <p className="text-sm text-muted leading-relaxed mb-4 flex-1">{product.tagline}</p>
        )}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
          <span className="font-medium text-lg">{product.price} kr</span>
          <ArrowRight
            size={16}
            className="text-muted group-hover:text-gold group-hover:translate-x-1 transition-all duration-200"
          />
        </div>
      </div>
    </Link>
  );
}

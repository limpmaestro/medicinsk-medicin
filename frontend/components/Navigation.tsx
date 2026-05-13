"use client";
import Link from "next/link";
import { ShoppingBag, FlaskConical } from "lucide-react";
import { useCart } from "./CartContext";

export function Navigation() {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur-sm border-b border-border">
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <FlaskConical
            size={20}
            className="text-gold transition-transform group-hover:rotate-12 duration-300"
          />
          <span className="font-serif text-lg tracking-tight">Medicinsk Medicin</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-muted">
          <Link href="/#produkter" className="hover:text-ink transition-colors">
            Produkter
          </Link>
          <Link href="/?symptom=stress#symptom" className="hover:text-ink transition-colors">
            Symptomsök
          </Link>
        </div>

        <Link
          href="/cart"
          className="relative flex items-center gap-2 text-sm hover:text-gold transition-colors"
        >
          <ShoppingBag size={20} />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-gold text-ink text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
          <span className="hidden md:inline">Varukorg</span>
        </Link>
      </nav>
    </header>
  );
}

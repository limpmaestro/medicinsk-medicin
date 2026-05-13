"use client";
import { useState } from "react";
import { useCart } from "@/components/CartContext";
import { Trash2, Plus, Minus, Loader2, Package } from "lucide-react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function CartPage() {
  const { items, removeItem, setQuantity, totalPrice, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    if (items.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const origin = window.location.origin;
      const res = await fetch(`${API}/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
          success_url: `${origin}/cart?success=true`,
          cancel_url: `${origin}/cart`,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail ?? "Checkout misslyckades");
      }
      const { session_url } = await res.json();
      window.location.href = session_url;
    } catch (e: any) {
      setError(e.message ?? "Okänt fel");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <Package size={48} className="text-border mx-auto mb-6" />
        <h1 className="font-serif text-3xl mb-3">Varukorgen är tom</h1>
        <p className="text-muted mb-8">Bläddra bland produkterna och lägg till något.</p>
        <Link href="/" className="btn-gold">
          Gå till sortimentet
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-serif text-headline mb-10">Varukorg</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product_id} className="flex gap-4 bg-white border border-border p-4">
              <div className="w-20 h-20 bg-border/30 shrink-0 flex items-center justify-center">
                {item.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <Package size={24} className="text-border" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-serif text-lg leading-tight mb-1">{item.name}</p>
                <p className="text-muted text-sm">{item.price} kr/st</p>
              </div>

              <div className="flex flex-col items-end justify-between">
                <button
                  onClick={() => removeItem(item.product_id)}
                  className="text-muted hover:text-red-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>

                <div className="flex items-center gap-2 border border-border">
                  <button
                    onClick={() => setQuantity(item.product_id, item.quantity - 1)}
                    className="px-2 py-1 hover:bg-border/40 transition-colors"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-sm w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => setQuantity(item.product_id, item.quantity + 1)}
                    className="px-2 py-1 hover:bg-border/40 transition-colors"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <p className="font-medium text-sm">{(item.price * item.quantity).toFixed(2)} kr</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-border p-6 h-fit sticky top-24">
          <h2 className="font-serif text-xl mb-6">Ordersummering</h2>

          <div className="space-y-2 text-sm mb-6">
            {items.map((i) => (
              <div key={i.product_id} className="flex justify-between text-muted">
                <span>{i.name} ×{i.quantity}</span>
                <span>{(i.price * i.quantity).toFixed(2)} kr</span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4 mb-6">
            <div className="flex justify-between font-medium text-lg">
              <span>Totalt</span>
              <span>{totalPrice.toFixed(2)} kr</span>
            </div>
            <p className="text-xs text-muted mt-1">Inkl. moms. Frakt beräknas i kassan.</p>
          </div>

          {error && (
            <p className="text-red-600 text-sm mb-4 border border-red-200 bg-red-50 p-3">{error}</p>
          )}

          <button
            onClick={handleCheckout}
            disabled={loading}
            className="btn-gold w-full justify-center mb-3"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Gå till betalning"}
          </button>

          <button
            onClick={clear}
            className="text-xs text-muted hover:text-ink transition-colors w-full text-center"
          >
            Töm varukorg
          </button>
        </div>
      </div>
    </div>
  );
}

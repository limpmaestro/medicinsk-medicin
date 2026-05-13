"use client";
import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "./CartContext";

interface Props {
  productId: string;
  name: string;
  price: number;
  imageUrl?: string;
  inStock: boolean;
}

export function AddToCartButton({ productId, name, price, imageUrl, inStock }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addItem({ product_id: productId, name, price, quantity: 1, image_url: imageUrl });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (!inStock) {
    return (
      <button disabled className="btn-outline opacity-40 cursor-not-allowed w-full justify-center">
        Slutsåld
      </button>
    );
  }

  return (
    <button onClick={handleAdd} className="btn-gold w-full justify-center">
      {added ? (
        <>
          <Check size={16} /> Tillagd i varukorg
        </>
      ) : (
        <>
          <ShoppingBag size={16} /> Lägg i varukorg
        </>
      )}
    </button>
  );
}

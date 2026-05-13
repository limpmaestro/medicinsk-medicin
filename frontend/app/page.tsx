import { SymptomSearch } from "@/components/SymptomSearch";
import { ProductCard } from "@/components/ProductCard";
import { ChevronDown } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getProducts() {
  try {
    const res = await fetch(`${API}/products`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <SymptomSearch />

      {/* Value props */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-border">
        {[
          {
            label: "Klinisk transparens",
            body: "Varje produkt redovisar aktiva substanser, doser och PubMed-källhänvisningar.",
          },
          {
            label: "Interaktionsvarningar",
            body: "Vi visar kontraindikationer och läkemedelsinteraktioner utan att dölja dem.",
          },
          {
            label: "Standardiserade extrakt",
            body: "Inga löst definierade 'proprietary blends'. Potens anges i procent.",
          },
        ].map((v) => (
          <div key={v.label}>
            <div className="w-8 h-px bg-gold mb-5" />
            <h3 className="font-serif text-xl mb-3">{v.label}</h3>
            <p className="text-muted text-sm leading-relaxed">{v.body}</p>
          </div>
        ))}
      </section>

      {/* Product grid */}
      <section id="produkter" className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-gold text-xs tracking-[0.25em] uppercase font-medium mb-3">
              Sortiment
            </p>
            <h2 className="font-serif text-headline">Alla produkter</h2>
          </div>
          <ChevronDown size={20} className="text-muted mb-1" />
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24 text-muted">
            <p className="font-serif text-xl mb-2">Inga produkter tillgängliga</p>
            <p className="text-sm">Kontrollera att backend-tjänsten är igång.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

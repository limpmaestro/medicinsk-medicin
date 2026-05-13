"use client";
import { useState, FormEvent } from "react";
import { Search, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  price: number;
  category?: string;
  potency_percentage?: number;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const SUGGESTIONS = ["stress", "sömn", "trötthet", "koncentration", "inflammation", "ångest"];

export function SymptomSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductSummary[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: FormEvent | null, override?: string) {
    e?.preventDefault();
    const term = override ?? query;
    if (!term.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `${API}/products/search?symptom=${encodeURIComponent(term.trim())}`
      );
      setResults(await res.json());
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="symptom" className="bg-ink text-cream py-24 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-gold text-xs tracking-[0.25em] uppercase mb-4 font-medium">
          Evidensbaserad rådgivning
        </p>
        <h1 className="font-serif text-display mb-6">
          Vad vill du <em>förbättra</em>?
        </h1>
        <p className="text-cream/60 text-lg mb-10 max-w-xl mx-auto font-light leading-relaxed">
          Skriv ett symptom eller hälsomål — vi matchar mot kliniska studier och visar
          preparat med dokumenterad effekt.
        </p>

        <form onSubmit={(e) => handleSearch(e)} className="relative max-w-xl mx-auto mb-6">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40 pointer-events-none"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="t.ex. stress, sömn, trötthet…"
            className="w-full bg-white/10 border border-white/20 text-cream placeholder-cream/40
                       pl-12 pr-32 py-4 text-base focus:outline-none focus:border-gold transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 btn-gold !py-2 !px-4 text-sm disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Sök"}
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setQuery(s);
                handleSearch(null, s);
              }}
              className="text-xs text-cream/50 border border-white/15 px-3 py-1.5 hover:border-gold
                         hover:text-gold transition-colors capitalize"
            >
              {s}
            </button>
          ))}
        </div>

        {searched && (
          <div className="mt-8 text-left">
            {loading ? null : results && results.length === 0 ? (
              <p className="text-cream/50 text-center">
                Inga produkter hittades för &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <div className="grid gap-3">
                {results?.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className="flex items-center justify-between bg-white/8 border border-white/10
                               hover:border-gold/50 px-5 py-4 transition-colors group"
                  >
                    <div>
                      <p className="font-serif text-lg mb-0.5 group-hover:text-gold transition-colors">
                        {p.name}
                      </p>
                      {p.tagline && (
                        <p className="text-sm text-cream/50">{p.tagline}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 shrink-0 ml-4">
                      <span className="text-gold font-medium">{p.price} kr</span>
                      <ArrowRight size={16} className="text-cream/30 group-hover:text-gold transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

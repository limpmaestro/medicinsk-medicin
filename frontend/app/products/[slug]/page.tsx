import { notFound } from "next/navigation";
import { ExternalLink, AlertTriangle, FlaskConical, BookOpen, Package } from "lucide-react";
import { AddToCartButton } from "@/components/AddToCartButton";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getProduct(slug: string) {
  const res = await fetch(`${API}/products/${slug}`, { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch product");
  return res.json();
}

const EVIDENCE_LABEL: Record<string, string> = {
  Clinical:    "Klinisk evidens",
  Traditional: "Traditionell användning",
  Emerging:    "Växande evidens",
};

const SEVERITY_COLOR: Record<string, string> = {
  Low:      "text-green-700 bg-green-50 border-green-200",
  Moderate: "text-amber-700 bg-amber-50 border-amber-200",
  High:     "text-red-700 bg-red-50 border-red-200",
};

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);
  if (!product) notFound();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div className="aspect-square bg-border/30 flex items-center justify-center">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <Package size={80} className="text-border" />
          )}
        </div>

        <div className="flex flex-col justify-center">
          {product.category && (
            <p className="text-gold text-xs tracking-[0.25em] uppercase font-medium mb-4">
              {product.category}
            </p>
          )}
          <h1 className="font-serif text-headline mb-3">{product.name}</h1>
          {product.tagline && (
            <p className="text-muted text-lg mb-6 leading-relaxed font-light">{product.tagline}</p>
          )}

          {product.potency_percentage && (
            <div className="flex items-center gap-2 mb-6">
              <FlaskConical size={14} className="text-gold" />
              <span className="text-sm font-medium">
                Potens: {product.potency_percentage}% standardiserat extrakt
              </span>
            </div>
          )}

          <p className="text-3xl font-light mb-2">{product.price} kr</p>
          <p className="text-sm text-muted mb-8">
            {product.stock_count > 0
              ? `${product.stock_count} i lager`
              : "Tillfälligt slut"}
          </p>

          {product.dosage_instructions && (
            <div className="bg-white border border-border p-4 mb-8 text-sm">
              <p className="font-medium mb-1 text-xs tracking-widest uppercase text-muted">Dosering</p>
              <p className="leading-relaxed">{product.dosage_instructions}</p>
            </div>
          )}

          <AddToCartButton
            productId={product.id}
            name={product.name}
            price={parseFloat(product.price)}
            imageUrl={product.image_url}
            inStock={product.stock_count > 0}
          />
        </div>
      </div>

      {/* Description */}
      <div className="section-rule max-w-prose">
        <h2 className="font-serif text-2xl mb-4">Om produkten</h2>
        <p className="text-muted leading-relaxed">{product.description}</p>
      </div>

      {/* Active Compounds */}
      {product.compounds?.length > 0 && (
        <div className="section-rule">
          <h2 className="font-serif text-2xl mb-6 flex items-center gap-2">
            <FlaskConical size={20} className="text-gold" />
            Aktiva substanser
          </h2>
          <div className="grid gap-4">
            {product.compounds.map((c: any) => (
              <div key={c.id} className="bg-white border border-border p-5">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h3 className="font-medium">{c.compound_name}</h3>
                  {c.concentration_mg && (
                    <span className="text-sm text-gold font-medium shrink-0">
                      {c.concentration_mg} mg
                    </span>
                  )}
                </div>
                {c.mechanism_of_action && (
                  <p className="text-sm text-muted leading-relaxed">{c.mechanism_of_action}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Health Benefits */}
      {product.benefits?.length > 0 && (
        <div className="section-rule">
          <h2 className="font-serif text-2xl mb-6">Dokumenterade hälsoeffekter</h2>
          <div className="grid gap-3">
            {product.benefits.map((b: any) => (
              <div key={b.id} className="flex items-start gap-4 p-4 bg-white border border-border">
                <span className={`evidence-badge shrink-0 ${`evidence-${b.evidence_level}`}`}>
                  {EVIDENCE_LABEL[b.evidence_level] ?? b.evidence_level}
                </span>
                <p className="text-sm leading-relaxed pt-0.5">{b.benefit_description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interaction Warnings */}
      {product.warnings?.length > 0 && (
        <div className="section-rule">
          <h2 className="font-serif text-2xl mb-6 flex items-center gap-2">
            <AlertTriangle size={20} className="text-amber-500" />
            Interaktioner & kontraindikationer
          </h2>
          <div className="grid gap-3">
            {product.warnings.map((w: any) => (
              <div
                key={w.id}
                className={`flex items-start gap-4 p-4 border text-sm ${SEVERITY_COLOR[w.severity] ?? ""}`}
              >
                <div className="shrink-0 font-medium text-xs tracking-widest uppercase pt-0.5">
                  {w.severity}
                </div>
                <div>
                  <p className="leading-relaxed">{w.warning_description}</p>
                  {w.contraindicated_with && (
                    <p className="mt-1 opacity-70">Berör: {w.contraindicated_with}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scientific Sources */}
      {product.sources?.length > 0 && (
        <div className="section-rule">
          <h2 className="font-serif text-2xl mb-6 flex items-center gap-2">
            <BookOpen size={20} className="text-gold" />
            Vetenskapliga källhänvisningar
          </h2>
          <div className="grid gap-4">
            {product.sources.map((s: any) => (
              <div key={s.id} className="border-l-2 border-gold pl-5 py-1">
                <p className="font-medium text-sm mb-1">{s.title}</p>
                {s.authors && (
                  <p className="text-xs text-muted mb-1">{s.authors}</p>
                )}
                <div className="flex items-center gap-4 flex-wrap text-xs text-muted">
                  {s.journal && <span>{s.journal}</span>}
                  {s.publication_year && <span>{s.publication_year}</span>}
                  {s.pubmed_id && (
                    <a
                      href={`https://pubmed.ncbi.nlm.nih.gov/${s.pubmed_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-gold hover:underline"
                    >
                      PubMed <ExternalLink size={10} />
                    </a>
                  )}
                  {s.doi && (
                    <a
                      href={`https://doi.org/${s.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-gold hover:underline"
                    >
                      DOI <ExternalLink size={10} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

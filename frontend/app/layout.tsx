import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/Navigation";
import { CartProvider } from "@/components/CartContext";

export const metadata: Metadata = {
  title: "Medicinsk Medicin — Klinisk kvalitet för vardagen",
  description:
    "Evidensbaserade kosttillskott med full vetenskaplig transparens. Dosering, interaktioner och PubMed-källor — alltid synliga.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sv">
      <body className="bg-cream min-h-screen font-sans">
        <CartProvider>
          <Navigation />
          <main>{children}</main>
          <footer className="border-t border-border mt-24 py-12 px-6">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-8 text-sm text-muted">
              <div>
                <p className="font-serif text-ink text-base mb-2">Medicinsk Medicin</p>
                <p className="max-w-sm">
                  Vi är inte ett apotek. Kosttillskott ersätter inte läkemedelsbedömning.
                  Rådgör med sjukvården vid medicinsk behandling.
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-ink font-medium mb-2">Transparens</p>
                <p>Alla dosangivelser baseras på kliniska studier</p>
                <p>PubMed-källor redovisas på varje produkt</p>
                <p>Interaktionsvarningar granskas löpande</p>
              </div>
            </div>
            <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-border text-xs text-muted">
              © 2025 Medicinsk Medicin AB · Org.nr 556000-0000 · Stockholm, Sverige
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}

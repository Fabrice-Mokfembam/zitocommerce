"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { PRODUCTS, formatXaf } from "@/lib/products";

export default function ShopPage() {
  const { addToCart } = useCart();

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-5xl font-black uppercase tracking-tight">All Footwear</h1>
      <p className="mt-2 text-sm uppercase tracking-widest text-slate-500">Engineered for performance</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCTS.map((product) => (
          <div key={product.id} className="border border-slate-200 bg-white">
            <img src={product.image} alt={product.name} className="h-72 w-full object-cover" />
            <div className="p-4">
              <p className="text-xs uppercase tracking-widest text-slate-500">{product.category}</p>
              <h2 className="text-xl font-bold">{product.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{product.description}</p>
              <p className="mt-3 font-semibold">{formatXaf.format(product.priceXaf)} XAF</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => addToCart(product.id)}
                  className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
                >
                  Add to bag
                </button>
                <Link href={`/product/${product.slug}`} className="rounded border px-4 py-2 text-sm">
                  Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

"use client";

import { useParams } from "next/navigation";
import { useCart } from "@/components/cart-context";
import { PRODUCTS, formatXaf } from "@/lib/products";

export default function ProductDetailPage() {
  const { addToCart } = useCart();
  const params = useParams<{ slug: string }>();
  const product = PRODUCTS.find((item) => item.slug === params.slug);
  if (!product) {
    return <main className="mx-auto max-w-6xl px-4 py-12">Product not found.</main>;
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
      <img src={product.image} alt={product.name} className="h-[480px] w-full object-cover" />
      <div>
        <p className="text-xs uppercase tracking-widest text-blue-700">New Arrival</p>
        <h1 className="mt-2 text-5xl font-black italic tracking-tight">{product.name}</h1>
        <p className="mt-4 text-slate-600">{product.description}</p>
        <p className="mt-6 text-2xl font-black">{formatXaf.format(product.priceXaf)} XAF</p>
        <button
          onClick={() => addToCart(product.id)}
          className="mt-8 w-full rounded bg-black px-6 py-4 text-sm font-black uppercase tracking-widest text-white"
        >
          Add to Bag
        </button>
      </div>
    </main>
  );
}

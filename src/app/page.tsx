"use client";

import Link from "next/link";
import { PRODUCTS, formatXaf } from "@/lib/products";
import { useCart } from "@/components/cart-context";

export default function Home() {
  const { addToCart } = useCart();

  return (
    <main>
      <section className="relative flex min-h-[72vh] items-center bg-black">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBBMxhdVz9JxaGSLVnVUnZu-henuQ7fojIuRnGZBpacyMy3NbSBMYcsw1ceaigUn4dssOKCf3ITPD-hrbsTWJot48ZizwAyt2_npvO--935Lp82ATE9iK8yb5EPmdVc0f_rZHm0oSJAtzGqTYkKF7sYWrPOcQDz62Pu-3673thqpQTdi3vx74Cr8fhbbzG8ue76EzyPEn9iET5klyEw_3PwG1CSAt1g5jvUH2obBH-07F0ggJVHcrffWC-aPmLjyaBybeMdCxpAQ80"
          alt="Hero"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 text-white">
          <h1 className="max-w-3xl text-5xl font-black italic tracking-tight md:text-7xl">
            Engineered for the extraordinary
          </h1>
          <p className="mt-4 max-w-lg text-white/85">
            Premium sportswear with simple checkout powered by Zito Pay.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-block bg-white px-6 py-3 text-sm font-black uppercase tracking-widest text-black"
          >
            Shop Now
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-black italic tracking-tight">Latest Arrivals</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {PRODUCTS.map((product) => (
            <article key={product.id} className="overflow-hidden border border-slate-200 bg-white">
              <img src={product.image} alt={product.name} className="h-72 w-full object-cover" />
              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">{product.category}</p>
              <h2 className="text-lg font-semibold">{product.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{product.description}</p>
              <p className="mt-3 font-medium">{formatXaf.format(product.priceXaf)} XAF</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(product.id)}
                  className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white"
                >
                  Add to cart
                </button>
                <Link href={`/product/${product.slug}`} className="rounded border border-slate-300 px-3 py-2 text-sm">
                  View
                </Link>
              </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

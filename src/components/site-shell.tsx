"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { count } = useCart();

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="fixed top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-2xl font-black italic tracking-tight">
            ZITOCOMMERCE
          </Link>
          <div className="hidden gap-8 md:flex">
            <Link href="/" className="text-xs font-bold tracking-widest hover:text-blue-700">
              HOME
            </Link>
            <Link href="/shop" className="text-xs font-bold tracking-widest hover:text-blue-700">
              SHOP
            </Link>
            <Link href="/checkout" className="text-xs font-bold tracking-widest hover:text-blue-700">
              CHECKOUT
            </Link>
          </div>
          <Link href="/checkout" className="relative text-sm font-semibold">
            Cart
            <span className="absolute -right-4 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-xs text-white">
              {count}
            </span>
          </Link>
        </div>
      </nav>

      <div className="pt-20">{children}</div>

      <footer className="mt-20 border-t border-slate-200 bg-black text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 md:flex-row">
          <p className="text-lg font-black italic">ZITOCOMMERCE</p>
          <div className="flex gap-6 text-xs uppercase tracking-widest text-slate-300">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

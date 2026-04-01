"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-context";
import { PRODUCTS, formatXaf } from "@/lib/products";

type Gateway = "MTN_MOMO" | "ORANGE_MONEY";

export default function CheckoutPage() {
  const { cart, setQty, subtotal } = useCart();
  const [gateway, setGateway] = useState<Gateway>("MTN_MOMO");
  const [msisdn, setMsisdn] = useState("");
  const [quoteId, setQuoteId] = useState("");
  const [fees, setFees] = useState(0);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const items = useMemo(() => PRODUCTS.filter((p) => (cart[p.id] || 0) > 0), [cart]);

  const createQuote = async () => {
    setLoading(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: String(subtotal), currency: "XAF", gateway, msisdn }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Quote failed");
      setQuoteId(payload.quoteId);
      setFees(payload.feesXaf);
      setTotal(payload.totalXaf);
      setStatus("Quote created. Confirm amount and proceed to pay.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Quote failed");
    } finally {
      setLoading(false);
    }
  };

  const proceedToPay = async () => {
    setLoading(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/checkout/collect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteId }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Collect failed");
      setStatus(payload.status === "SUCCESS" ? "Payment successful." : `Payment status: ${payload.status}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-12">
      <section className="lg:col-span-8">
        <h1 className="text-5xl font-black uppercase tracking-tight">Your Bag</h1>
        <div className="mt-8 space-y-5">
          {items.length === 0 ? <p className="text-slate-600">Your cart is empty.</p> : null}
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 border border-slate-200 bg-white p-4">
              <img src={item.image} alt={item.name} className="h-24 w-24 object-cover" />
              <div className="flex-1">
                <h2 className="font-bold">{item.name}</h2>
                <p className="text-sm text-slate-600">{formatXaf.format(item.priceXaf)} XAF</p>
                <div className="mt-2 flex items-center gap-2">
                  <button className="rounded border px-2" onClick={() => setQty(item.id, (cart[item.id] || 0) - 1)}>
                    -
                  </button>
                  <span>{cart[item.id]}</span>
                  <button className="rounded border px-2" onClick={() => setQty(item.id, (cart[item.id] || 0) + 1)}>
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <aside className="lg:col-span-4">
        <div className="border border-slate-200 bg-white p-6">
          <h2 className="text-2xl font-black uppercase">Checkout</h2>
          <div className="mt-6 space-y-3">
            <select
              value={gateway}
              onChange={(e) => setGateway(e.target.value as Gateway)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              <option value="MTN_MOMO">MTN MoMo</option>
              <option value="ORANGE_MONEY">Orange Money</option>
            </select>
            <input
              value={msisdn}
              onChange={(e) => setMsisdn(e.target.value)}
              placeholder="237670000000"
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatXaf.format(subtotal)} XAF</span>
            </div>
            <div className="flex justify-between">
              <span>Charges</span>
              <span>{formatXaf.format(fees)} XAF</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold">
              <span>Total to pay</span>
              <span>{formatXaf.format(total || subtotal)} XAF</span>
            </div>
          </div>

          <button
            disabled={loading || subtotal <= 0}
            onClick={createQuote}
            className="mt-6 w-full rounded bg-black px-4 py-3 text-sm font-bold uppercase tracking-widest text-white disabled:opacity-50"
          >
            {loading ? "Processing..." : "Check quote"}
          </button>

          <button
            disabled={loading || !quoteId}
            onClick={proceedToPay}
            className="mt-3 w-full rounded bg-blue-700 px-4 py-3 text-sm font-bold uppercase tracking-widest text-white disabled:opacity-50"
          >
            Proceed to pay
          </button>

          {status ? <p className="mt-4 text-sm text-green-700">{status}</p> : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </div>
      </aside>
    </main>
  );
}

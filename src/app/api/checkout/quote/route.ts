import { NextResponse } from "next/server";
import { zitoRequest } from "@/lib/zito";

type Gateway = "MTN_MOMO" | "ORANGE_MONEY";

export async function POST(request: Request) {
  try {
    const { amount, currency, gateway, msisdn } = (await request.json()) as {
      amount: string;
      currency: "XAF";
      gateway: Gateway;
      msisdn: string;
    };

    if (!amount || !currency || !gateway || !msisdn) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const quote = await zitoRequest<{ quote_id: string }>("POST", "/api/v1/wallets/quote", {
      gateway,
      transaction_type: "COLLECTION",
      amount,
      currency,
      payer: { msisdn },
    });

    const subtotal = Number(amount);
    const feesXaf = Math.round(subtotal * 0.015 + 100);
    const totalXaf = subtotal + feesXaf;

    return NextResponse.json({
      quoteId: quote.quote_id,
      subtotalXaf: subtotal,
      feesXaf,
      totalXaf,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Quote failed";
    console.error("[quote] Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

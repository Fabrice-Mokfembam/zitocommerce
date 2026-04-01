import crypto from "crypto";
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
      return NextResponse.json({ error: "Missing required checkout fields." }, { status: 400 });
    }

    const quote = await zitoRequest<{ quote_id: string }>("POST", "/api/v1/wallets/quote", {
      gateway,
      transaction_type: "COLLECTION",
      amount,
      currency,
      payer: { msisdn },
    });

    const collect = await zitoRequest<{ transaction_id: string; status: string }>(
      "POST",
      "/api/v1/wallets/collect",
      { quote_id: quote.quote_id, idempotency_key: crypto.randomUUID() }
    );

    let finalStatus = collect.status;
    for (let i = 0; i < 24; i += 1) {
      const transaction = await zitoRequest<{ status: string }>(
        "GET",
        `/api/v1/wallets/transactions/${collect.transaction_id}`,
        undefined
      );
      finalStatus = transaction.status;
      if (finalStatus === "SUCCESS" || finalStatus === "FAILED") break;
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    return NextResponse.json({ transactionId: collect.transaction_id, status: finalStatus });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal payment error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

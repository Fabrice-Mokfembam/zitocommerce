import crypto from "crypto";
import { NextResponse } from "next/server";
import { zitoRequest } from "@/lib/zito";

export async function POST(request: Request) {
  try {
    const { quoteId } = (await request.json()) as { quoteId: string };
    if (!quoteId) {
      return NextResponse.json({ error: "Missing quoteId." }, { status: 400 });
    }

    const collect = await zitoRequest<{ transaction_id: string; status: string }>(
      "POST",
      "/api/v1/wallets/collect",
      { quote_id: quoteId, idempotency_key: crypto.randomUUID() }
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
    const message = error instanceof Error ? error.message : "Collect failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

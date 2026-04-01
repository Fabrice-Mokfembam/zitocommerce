import crypto from "crypto";
import axios, { isAxiosError } from "axios";

const ZITO_VERSION = "1.0";

export function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function normalizeOrigin(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error("ZITO_ORIGIN cannot be empty.");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed.replace(/\/+$/, "");
  }
  return `https://${trimmed.replace(/\/+$/, "")}`;
}

function normalizeBaseUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error("ZITO_API_BASE_URL cannot be empty.");
  return trimmed.replace(/\/+$/, "");
}

function buildZitoHeaders(
  method: string,
  path: string,
  bodyObject: unknown,
  origin: string,
  apiKey: string,
  secretKey: string
) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomUUID();
  const sortedQuery = "";
  const bodyRaw = bodyObject ? JSON.stringify(bodyObject) : "";
  const stringToSign = `${method}${path}${sortedQuery}${bodyRaw}${timestamp}${nonce}${origin}`;
  const signature = crypto.createHmac("sha256", secretKey).update(stringToSign).digest("hex");

  return {
    "Content-Type": "application/json",
    "x-zito-version": ZITO_VERSION,
    "x-zito-origin": origin,
    "x-zito-key": apiKey,
    "x-zito-timestamp": timestamp,
    "x-zito-nonce": nonce,
    "x-zito-signature": signature,
  };
}

export async function zitoRequest<TResponse>(
  method: "POST" | "GET",
  path: string,
  body: unknown
): Promise<TResponse> {
  const apiKey = getRequiredEnv("ZITO_API_KEY");
  const secretKey = getRequiredEnv("ZITO_SECRET_KEY");
  const origin = normalizeOrigin(getRequiredEnv("ZITO_ORIGIN"));
  const baseUrl = normalizeBaseUrl(getRequiredEnv("ZITO_API_BASE_URL"));

  const headers = buildZitoHeaders(method, path, body, origin, apiKey, secretKey);
  const url = `${baseUrl}${path}`;
  console.log(`[zito] → ${method} ${url}`);

  try {
    const response = await axios<TResponse>({
      method,
      url,
      headers,
      data: method === "GET" ? undefined : body,
      timeout: 30000,
    });
    console.log(`[zito] ← ${response.status} ${method} ${path}`);
    return response.data;
  } catch (e) {
    if (isAxiosError(e)) {
      if (e.response) {
        // Server replied with a non-2xx status
        const status = e.response.status;
        const data = JSON.stringify(e.response.data);
        console.error(`[zito] ${method} ${path} → ${status}`, data);
        throw new Error(`Zito API error ${status}: ${data}`);
      } else if (e.request) {
        // Request was made but no response received (timeout, network issue)
        const code = e.code ?? "NO_RESPONSE";
        console.error(`[zito] Network error on ${method} ${url}: ${code}`);
        throw new Error(`Network error reaching ZitoPay (${code}). Is the API server reachable?`);
      }
    }
    console.error(`[zito] Unexpected error on ${method} ${url}:`, e);
    throw new Error(`Unexpected error: ${e instanceof Error ? e.message : String(e)}`);
  }
}

# ZitoPay eCommerce Integration Guide

Welcome to the ZitoPay Developer Documentation! This guide explains how to integrate ZitoPay into your eCommerce platform to collect Mobile Money payments (MTN MoMo and Orange Money).

---

## 1. Authentication & Security Concepts

Security is our top priority. Every request to the ZitoPay API requires cryptographic signing to ensure that the request comes from you and hasn't been tampered with.

To integrate, you will need two credentials from your Merchant Dashboard:
1. **API Key (`x-zito-key`)**: Your public identifier. Sent as a plain text header.
2. **Secret Key**: Your private signing key. **NEVER send this over the network**. It is used locally on your server to generate the `x-zito-signature`.

### The 7 Required Request Headers
Every HTTP request must include the following headers:

| Header | Description |
|--------|-------------|
| `Content-Type` | Strictly `application/json` |
| `x-zito-version` | API Version. Use `1.0` |
| `x-zito-origin` | Your registered domain (e.g., `https://yourstore.com`) |
| `x-zito-key` | Your public API Key |
| `x-zito-timestamp` | The current Unix timestamp in seconds (e.g., `1711964201`). Requests older than 5 minutes will be rejected. |
| `x-zito-nonce` | A fresh, randomly generated UUID (e.g., `123e4567...`). Reused nonces will be immediately rejected to prevent replay attacks. |
| `x-zito-signature` | The HMAC-SHA256 signature calculated for this specific request. |

### How to Calculate `x-zito-signature`

**CRITICAL RULE:** Because your signature mathematically locks the URL Path, URL Query, and JSON Body together, **you must generate a brand new signature for EVERY SINGLE REQUEST.** You cannot reuse a signature meant for a `/quote` request on a `/collect` request.

Follow these steps to generate the signature:
1. Concatenate 7 parts of your request in exactly this order: `Method + Path + SortedQuery + RawBody + Timestamp + Nonce + Origin`
2. Sign the resulting string using HMAC-SHA256 and your **Secret Key**.
3. Output the result in `hex` format.

**Node.js Example for generating headers:**
```javascript
const crypto = require('crypto');

function buildZitoPayHeaders(method, path, bodyObject, origin, apiKey, secretKey) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomUUID(); // Requires fresh Nonce every time!
  
  // URL Query Parameters sorted alphabetically (Empty string if none)
  const sortedQuery = ''; 
  
  // JSON body (Empty string if GET request with no body)
  const bodyRaw = bodyObject ? JSON.stringify(bodyObject) : '';
  
  // Concatenate string strictly in this order:
  const stringToSign = `${method}${path}${sortedQuery}${bodyRaw}${timestamp}${nonce}${origin}`;
  
  // Generate HMAC SHA256 Signature
  const signature = crypto.createHmac('sha256', secretKey)
                          .update(stringToSign)
                          .digest('hex');

  return {
    'Content-Type': 'application/json',
    'x-zito-version': '1.0',
    'x-zito-origin': origin,
    'x-zito-key': apiKey,
    'x-zito-timestamp': timestamp,
    'x-zito-nonce': nonce,
    'x-zito-signature': signature
  };
}
```

---

## 2. The 3-Step Payment Flow (Collection)

Mobile money flows require a USSD push (a flash popup) on the user's phone where they must enter their PIN to approve the transaction.

Because this relies on the user performing a physical action, the process is asynchronous and split into 3 steps:

### Step 1: Create a Quote
Reserve the transaction and prepare the amount to be charged.

* **Endpoint:** `POST /api/v1/wallets/quote`
* **Request Body:**
```json
{
  "gateway": "MTN_MOMO",       // Or "ORANGE_MONEY"
  "transaction_type": "COLLECTION",
  "amount": "5000",            // Amount in XAF
  "currency": "XAF",
  "payer": { 
    "msisdn": "237670000000"   // Include the 237 country code
  }
}
```
* **Success Response (200 OK):**
```json
{
  "quote_id": "q_abcd123456789",
  "status": "Quote created successfully"
}
```

### Step 2: Execute Collection (Trigger USSD Popup)
Use the `quote_id` from Step 1 to trigger the payment on the user's phone.

* **Endpoint:** `POST /api/v1/wallets/collect`
* **Request Body:**
```json
{
  "quote_id": "q_abcd123456789",
  "idempotency_key": "YOUR_UNIQUE_UUID" // Prevents duplicate charges on retries
}
```
* **Success Response (202 Accepted):**
```json
{
  "transaction_id": "tx_xyz987654321",
  "status": "PROCESSING",
  "message": "Transaction initiated"
}
```

### Step 3: Poll for Transaction Status
The customer has received the prompt but hasn't entered their PIN yet. You must poll this endpoint every ~5 seconds to check if they completed the payment.

* **Endpoint:** `GET /api/v1/wallets/transactions/<transaction_id>`
* **Request Body:** *(Empty)*
* **Success Response (200 OK):**
```json
{
  "transaction_id": "tx_xyz987654321",
  "status": "SUCCESS",     // Or "FAILED", or "PROCESSING"
  "amount": "5000",
  "currency": "XAF",
  "payment_method": "MTN_MOMO"
}
```

**Status Meanings:**
* `PROCESSING`: User hasn't finished typing their PIN yet. Keep polling.
* `SUCCESS`: The payment is verified! You can safely fulfill the customer's eCommerce order.
* `FAILED`: The payment failed (user canceled, wrong PIN, insufficient funds, or timeout). Prompt the user to try again.

---

## 3. Implementation Checklist for Developers
* [ ] Store your Secret Key safely in your server's environment variables (`.env`).
* [ ] Ensure your server clock matches global time (NTP), so `timestamp` drift doesn't cause rejections.
* [ ] Verify your domain in the ZitoPay Merchant Dashboard to match `x-zito-origin`.
* [ ] Generate a highly random UUID for the `x-zito-nonce` on *every single request*.
* [ ] Set up a loop to poll the Status API (Step 3) until it returns `SUCCESS` or `FAILED` (typically times out after 2 minutes).

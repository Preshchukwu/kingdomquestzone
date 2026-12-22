import "server-only";

import { randomBytes } from "node:crypto";
import { z } from "zod";

import { env } from "@/env";
import { toMajor } from "@/lib/money";

const BASE_URL = "https://api.flutterwave.com/v3";

export class FlutterwaveError extends Error {
  constructor(
    message: string,
    readonly httpStatus: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "FlutterwaveError";
  }
}

const envelope = z.object({ status: z.string(), message: z.string().optional(), data: z.unknown() });

async function flw<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.FLW_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json: unknown = await res.json().catch(() => null);
  const parsed = envelope.safeParse(json);
  if (!res.ok || !parsed.success || parsed.data.status !== "success") {
    throw new FlutterwaveError(`Flutterwave ${path.split("?")[0]} failed`, res.status, json);
  }
  return schema.parse(parsed.data.data);
}

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Unguessable transaction reference, e.g. KQZ-7Q2M4K… (security.md §2.5). */
export function generateTxRef(): string {
  const bytes = randomBytes(16);
  let out = "";
  for (const b of bytes) out += BASE32[b & 31];
  return `KQZ-${out}`;
}

// ---- Create hosted payment link (Standard) ----
export type CreatePaymentInput = {
  txRef: string;
  amountMinor: number;
  currency: "NGN" | "USD";
  redirectUrl: string;
  customer: { email: string; name: string; phone?: string | undefined };
  orderId: string;
};

export async function createPaymentLink(input: CreatePaymentInput): Promise<string> {
  const data = await flw("/payments", z.object({ link: z.url() }), {
    method: "POST",
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: toMajor(input.amountMinor),
      currency: input.currency,
      redirect_url: input.redirectUrl,
      customer: {
        email: input.customer.email,
        name: input.customer.name,
        phonenumber: input.customer.phone,
      },
      customizations: {
        title: "Kingdom Quest Zone",
        description: "Truth or Dare: Spirit Quest & Kingdom Match",
        logo: `${env.NEXT_PUBLIC_SITE_URL}/brand/kqz-mark.png`,
      },
      meta: { order_id: input.orderId },
      payment_options: "card, banktransfer, ussd",
    }),
  });
  return data.link;
}

// ---- Verify a transaction: THE source of truth ----
export const verifiedTransactionSchema = z.object({
  id: z.number(),
  tx_ref: z.string(),
  flw_ref: z.string().optional(),
  amount: z.number(),
  charged_amount: z.number().optional(),
  currency: z.string(),
  status: z.string(),
  customer: z.object({ email: z.string() }).partial().optional(),
});
export type VerifiedTransaction = z.infer<typeof verifiedTransactionSchema>;

export function verifyTransaction(transactionId: number | string): Promise<VerifiedTransaction> {
  return flw(`/transactions/${encodeURIComponent(String(transactionId))}/verify`, verifiedTransactionSchema);
}

export function verifyByReference(txRef: string): Promise<VerifiedTransaction> {
  return flw(`/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`, verifiedTransactionSchema);
}

// ---- Refund (admin only) ----
export function refundTransaction(transactionId: number, amountMinor?: number) {
  return flw(`/transactions/${transactionId}/refund`, z.unknown(), {
    method: "POST",
    body: JSON.stringify(amountMinor ? { amount: toMajor(amountMinor) } : {}),
  });
}

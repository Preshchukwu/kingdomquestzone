import { describe, expect, it } from "vitest";

import { checkTransactionMatches } from "./payments";

const order = { txRef: "KQZ-ABC", totalMinor: 1_250_000, currency: "NGN" };
const tx = { tx_ref: "KQZ-ABC", amount: 12_500, currency: "NGN", status: "successful" };

describe("checkTransactionMatches", () => {
  it("accepts an exact match", () => {
    expect(checkTransactionMatches(tx, order)).toEqual({ ok: true });
  });

  it("rejects an underpayment", () => {
    expect(checkTransactionMatches({ ...tx, amount: 12_499.99 }, order).ok).toBe(false);
  });

  it("rejects a currency swap", () => {
    expect(checkTransactionMatches({ ...tx, currency: "USD" }, order).ok).toBe(false);
  });

  it("rejects a different tx_ref", () => {
    expect(checkTransactionMatches({ ...tx, tx_ref: "KQZ-OTHER" }, order).ok).toBe(false);
  });

  it("handles float amounts from the API", () => {
    expect(checkTransactionMatches({ ...tx, amount: 0.1 + 0.2 }, { ...order, totalMinor: 30 }).ok).toBe(true);
  });
});

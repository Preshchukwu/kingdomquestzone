import { beforeEach, describe, expect, it } from "vitest";

import { cartCount, cartStore } from "./cart";

describe("cart store", () => {
  beforeEach(() => cartStore.getState().clear());

  it("adds products and merges repeat adds", () => {
    cartStore.getState().add("spirit-quest-deck");
    cartStore.getState().add("spirit-quest-deck", 2);
    expect(cartStore.getState().lines).toEqual([{ slug: "spirit-quest-deck", qty: 3 }]);
  });

  it("keeps digital items at quantity 1", () => {
    cartStore.getState().add("kingdom-match-digital", 5);
    cartStore.getState().setQty("kingdom-match-digital", 3);
    expect(cartStore.getState().lines).toEqual([{ slug: "kingdom-match-digital", qty: 1 }]);
  });

  it("ignores unknown products and clamps quantities", () => {
    cartStore.getState().add("not-a-product");
    cartStore.getState().add("spirit-quest-deck");
    cartStore.getState().setQty("spirit-quest-deck", 999);
    expect(cartStore.getState().lines).toEqual([{ slug: "spirit-quest-deck", qty: 20 }]);
    cartStore.getState().setQty("spirit-quest-deck", 0);
    expect(cartCount(cartStore.getState().lines)).toBe(1);
  });

  it("removes lines", () => {
    cartStore.getState().add("spirit-quest-deck");
    cartStore.getState().remove("spirit-quest-deck");
    expect(cartStore.getState().lines).toEqual([]);
  });
});

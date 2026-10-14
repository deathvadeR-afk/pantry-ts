import { describe, expect, it } from "vitest";
import { Cart } from "../src/cart";

describe("Cart", () => {
  it("starts empty", () => {
    const cart = new Cart();
    expect(cart.lines()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(cart.totalCents()).toBe(0);
  });

  it("keeps different products as separate lines", () => {
    const cart = new Cart();
    cart.add({ sku: "mug", quantity: 1, unitCents: 800 });
    cart.add({ sku: "tea", quantity: 2, unitCents: 450 });
    expect(cart.lines()).toHaveLength(2);
    expect(cart.itemCount()).toBe(3);
    expect(cart.totalCents()).toBe(1700);
  });

  it("adds to the quantity of a product that is already there", () => {
    const cart = new Cart();
    cart.add({ sku: "tea", quantity: 2, unitCents: 450 });
    cart.add({ sku: "tea", quantity: 3, unitCents: 450 });
    expect(cart.lines()).toEqual([{ sku: "tea", quantity: 5, unitCents: 450 }]);
  });

  it("takes the newest price when a line is added again", () => {
    const cart = new Cart();
    cart.add({ sku: "tea", quantity: 1, unitCents: 450 });
    cart.add({ sku: "tea", quantity: 1, unitCents: 500 });
    expect(cart.totalCents()).toBe(1000);
  });

  it("removes a line", () => {
    const cart = new Cart();
    cart.add({ sku: "shirt", variant: "M", quantity: 1, unitCents: 2500 });
    expect(cart.remove("shirt", "M")).toBe(true);
    expect(cart.lines()).toEqual([]);
  });

  it("says so when there is nothing to remove", () => {
    expect(new Cart().remove("ghost")).toBe(false);
  });

  it("rejects quantities that are not positive whole numbers", () => {
    const cart = new Cart();
    expect(() => cart.add({ sku: "tea", quantity: 0, unitCents: 450 })).toThrow(RangeError);
    expect(() => cart.add({ sku: "tea", quantity: 1.5, unitCents: 450 })).toThrow(RangeError);
  });

  it("hands out copies, not the cart's own lines", () => {
    const cart = new Cart();
    cart.add({ sku: "tea", quantity: 1, unitCents: 450 });
    cart.lines()[0]!.quantity = 99;
    expect(cart.itemCount()).toBe(1);
  });
});

import { describe, expect, it } from "vitest";
import { decodeCursor, encodeCursor, pageOf, type Order } from "../src/pagination";

const order = (id: string, createdAt: number): Order => ({ id, createdAt, totalCents: 100 });

describe("pageOf", () => {
  const feed = [order("o1", 1000), order("o2", 2000), order("o3", 3000), order("o4", 4000), order("o5", 5000)];

  it("returns the newest orders first", () => {
    const page = pageOf(feed, 2);
    expect(page.items.map((o) => o.id)).toEqual(["o5", "o4"]);
    expect(page.nextCursor).not.toBeNull();
  });

  it("follows the cursor to the next pages", () => {
    const first = pageOf(feed, 2);
    const second = pageOf(feed, 2, first.nextCursor);
    expect(second.items.map((o) => o.id)).toEqual(["o3", "o2"]);
    const third = pageOf(feed, 2, second.nextCursor);
    expect(third.items.map((o) => o.id)).toEqual(["o1"]);
    expect(third.nextCursor).toBeNull();
  });

  it("has no next cursor when the feed ends exactly at the page boundary", () => {
    const four = feed.slice(0, 4);
    const first = pageOf(four, 2);
    const second = pageOf(four, 2, first.nextCursor);
    expect(second.items).toHaveLength(2);
    expect(second.nextCursor).toBeNull();
  });

  it("handles an empty feed", () => {
    expect(pageOf([], 10)).toEqual({ items: [], nextCursor: null });
  });

  it("puts the bigger id first when orders share a moment", () => {
    const page = pageOf([order("a", 1000), order("b", 1000), order("c", 500)], 10);
    expect(page.items.map((o) => o.id)).toEqual(["b", "a", "c"]);
  });

  it("rejects a bad limit", () => {
    expect(() => pageOf(feed, 0)).toThrow(RangeError);
    expect(() => pageOf(feed, 1.5)).toThrow(RangeError);
  });
});

describe("cursors", () => {
  it("are opaque strings that decode again", () => {
    const cursor = encodeCursor(order("x", 1234));
    expect(typeof cursor).toBe("string");
    expect(() => decodeCursor(cursor)).not.toThrow();
  });

  it("rejects garbage", () => {
    expect(() => decodeCursor("!!!")).toThrow(RangeError);
  });
});

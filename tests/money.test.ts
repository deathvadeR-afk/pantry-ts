import { describe, expect, it } from "vitest";
import { formatCents, percentOf, splitEvenly } from "../src/money";

describe("formatCents", () => {
  it("formats whole and part amounts", () => {
    expect(formatCents(0)).toBe("0.00");
    expect(formatCents(5)).toBe("0.05");
    expect(formatCents(1999)).toBe("19.99");
    expect(formatCents(-250)).toBe("-2.50");
  });
});

describe("splitEvenly", () => {
  it("splits an exact amount equally", () => {
    expect(splitEvenly(100, 4)).toEqual([25, 25, 25, 25]);
  });

  it("always adds up to the total and keeps shares within a cent of each other", () => {
    const shares = splitEvenly(100, 3);
    expect(shares.reduce((a, b) => a + b, 0)).toBe(100);
    expect(Math.max(...shares) - Math.min(...shares)).toBeLessThanOrEqual(1);
  });

  it("handles zero and a single share", () => {
    expect(splitEvenly(0, 3)).toEqual([0, 0, 0]);
    expect(splitEvenly(799, 1)).toEqual([799]);
  });

  it("rejects bad input", () => {
    expect(() => splitEvenly(100, 0)).toThrow(RangeError);
    expect(() => splitEvenly(-1, 2)).toThrow(RangeError);
    expect(() => splitEvenly(1.5, 2)).toThrow(RangeError);
  });
});

describe("percentOf", () => {
  it("rounds half up to the cent", () => {
    expect(percentOf(1050, 12.5)).toBe(131);
    expect(percentOf(10, 5)).toBe(1);
    expect(percentOf(1000, 10)).toBe(100);
  });
});

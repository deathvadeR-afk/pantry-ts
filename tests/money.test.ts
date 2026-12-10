import { describe, expect, it } from "vitest";
import { formatCents, parseCents, percentOf, splitEvenly } from "../src/money";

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

describe("parseCents", () => {
  function expectInvalid(value: unknown) {
    expect(() => parseCents(value as string)).toThrow(RangeError);
    expect(() => parseCents(value as string)).toThrow("invalid amount");
  }

  it("[QP-QPPANTS-2-1] is exported from src/money and reads a two-decimal price into cents", () => {
    expect(typeof parseCents).toBe("function");
    expect(parseCents("12.50")).toBe(1250);
  });

  it("[QP-QPPANTS-2-2] reads a price with one decimal digit as whole cents", () => {
    expect(parseCents("12.5")).toBe(1250);
  });

  it("[QP-QPPANTS-2-3] reads a whole-number price as whole units in cents", () => {
    expect(parseCents("12")).toBe(1200);
  });

  it("[QP-QPPANTS-2-4] reads an amount under one unit as its cents", () => {
    expect(parseCents("0.05")).toBe(5);
  });

  it("[QP-QPPANTS-2-5] reads a large amount with cents without losing precision", () => {
    expect(parseCents("1000000.01")).toBe(100000001);
  });

  it("[QP-QPPANTS-2-6] reads a negative amount with two decimals as negative cents", () => {
    expect(parseCents("-3.07")).toBe(-307);
  });

  it("[QP-QPPANTS-2-7] reads a negative amount under one unit as negative cents", () => {
    expect(parseCents("-0.05")).toBe(-5);
  });

  it("[QP-QPPANTS-2-8] removes spaces at the start and end before reading the amount", () => {
    expect(parseCents(" 7.99 ")).toBe(799);
  });

  it("[QP-QPPANTS-2-9] returns plain zero, not negative zero, for a text of minus zero", () => {
    expect(Object.is(parseCents("-0"), 0)).toBe(true);
  });

  it("[QP-QPPANTS-2-10] rejects empty and blank text with RangeError invalid amount", () => {
    expectInvalid("");
    expectInvalid(" ");
  });

  it("[QP-QPPANTS-2-11] rejects a missing digit on either side of the decimal dot", () => {
    expectInvalid("1.");
    expectInvalid(".5");
  });

  it("[QP-QPPANTS-2-12] rejects more than two decimal places and a second dot", () => {
    expectInvalid("1.234");
    expectInvalid("12.50.1");
  });

  it("[QP-QPPANTS-2-13] rejects a comma used in place of the decimal dot", () => {
    expectInvalid("1,50");
  });

  it("[QP-QPPANTS-2-14] rejects a plus sign and a doubled minus sign", () => {
    expectInvalid("+5");
    expectInvalid("--5");
  });

  it("[QP-QPPANTS-2-15] rejects letters, exponent notation and a currency symbol", () => {
    expectInvalid("abc");
    expectInvalid("1e3");
    expectInvalid("$5");
  });

  it("[QP-QPPANTS-2-16] rejects null with RangeError invalid amount", () => {
    expectInvalid(null);
  });

  it("[QP-QPPANTS-2-17] rejects a number passed instead of text with RangeError invalid amount", () => {
    expectInvalid(1250);
  });

  it("[QP-QPPANTS-2-18] round-trips every whole-cent value from -100000 to 100000", () => {
    const mismatches: number[] = [];
    for (let n = -100000; n <= 100000; n++) {
      if (parseCents(formatCents(n)) !== n) mismatches.push(n);
    }
    expect(mismatches).toEqual([]);
  });
});

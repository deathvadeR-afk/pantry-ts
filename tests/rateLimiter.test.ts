import { describe, expect, it } from "vitest";
import { TokenBucket } from "../src/rateLimiter";

function clock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

describe("TokenBucket", () => {
  it("starts full", () => {
    const c = clock();
    const bucket = new TokenBucket(5, 1, c.now);
    expect(bucket.available()).toBe(5);
  });

  it("lets requests through until it is empty", () => {
    const c = clock();
    const bucket = new TokenBucket(3, 1, c.now);
    expect([bucket.tryTake(), bucket.tryTake(), bucket.tryTake(), bucket.tryTake()]).toEqual([true, true, true, false]);
  });

  it("refills with time", () => {
    const c = clock();
    const bucket = new TokenBucket(5, 1, c.now);
    bucket.tryTake(5);
    c.advance(2000);
    expect(bucket.available()).toBe(2);
    expect(bucket.tryTake(3)).toBe(false);
    expect(bucket.tryTake(2)).toBe(true);
  });

  it("takes several tokens at once only if it has them all", () => {
    const c = clock();
    const bucket = new TokenBucket(4, 1, c.now);
    expect(bucket.tryTake(5)).toBe(false);
    expect(bucket.available()).toBe(4);
  });

  it("ignores a clock that goes backwards", () => {
    const c = clock(10_000);
    const bucket = new TokenBucket(2, 1, c.now);
    bucket.tryTake(2);
    c.advance(-5000);
    expect(bucket.available()).toBe(0);
  });

  it("rejects nonsense settings", () => {
    expect(() => new TokenBucket(0, 1)).toThrow(RangeError);
    expect(() => new TokenBucket(5, 0)).toThrow(RangeError);
  });
});

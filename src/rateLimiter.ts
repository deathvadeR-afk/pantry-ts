/**
 * Token bucket: holds at most `capacity` tokens, gains `refillPerSecond` tokens each second, and a request is allowed
 * only if it can take the tokens it needs. Starts full. Time comes from an injected clock so it can be tested.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefillMs: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
    private readonly now: () => number = Date.now,
  ) {
    if (capacity < 1 || refillPerSecond <= 0) throw new RangeError("capacity and refill rate must be positive");
    this.tokens = capacity;
    this.lastRefillMs = now();
  }

  private refill(): void {
    const current = this.now();
    const elapsedSeconds = Math.max(0, current - this.lastRefillMs) / 1000;
    this.tokens += elapsedSeconds * this.refillPerSecond;
    this.lastRefillMs = current;
  }

  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  available(): number {
    this.refill();
    return Math.floor(this.tokens);
  }
}

/**
 * Cursor pagination for the order feed.
 *
 * The feed is newest first. When several orders were placed at the same instant, the one with the bigger id comes
 * first. A page holds at most `limit` orders; `nextCursor` is an opaque string to pass back to get the page after
 * this one, or null when this page is the last. Paging through the feed must show every order exactly once, even
 * when orders keep arriving between requests.
 */

export interface Order {
  id: string;
  createdAt: number; // epoch milliseconds
  totalCents: number;
}

export interface Page {
  items: Order[];
  nextCursor: string | null;
}

function newestFirst(a: Order, b: Order): number {
  if (a.createdAt !== b.createdAt) return b.createdAt - a.createdAt;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}

export function encodeCursor(order: Order): string {
  return Buffer.from(String(order.createdAt)).toString("base64url");
}

export function decodeCursor(cursor: string): number {
  const text = Buffer.from(cursor, "base64url").toString("utf8");
  const value = Number(text);
  if (text === "" || !Number.isFinite(value)) throw new RangeError("bad cursor");
  return value;
}

export function pageOf(orders: Order[], limit: number, cursor: string | null = null): Page {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("limit must be a positive integer");
  const sorted = [...orders].sort(newestFirst);
  const after = cursor === null ? null : decodeCursor(cursor);
  const remaining = after === null ? sorted : sorted.filter((o) => o.createdAt < after);
  const items = remaining.slice(0, limit);
  const last = items[items.length - 1];
  const nextCursor = remaining.length > limit && last ? encodeCursor(last) : null;
  return { items, nextCursor };
}

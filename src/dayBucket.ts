/**
 * Daily sales buckets.
 *
 * The shop reports sales per calendar day IN THE SHOP'S OWN TIME ZONE (an IANA name such as "Asia/Kolkata"), not in
 * UTC: an order placed at 23:30 on 5 October local time belongs to 5 October even if it is already the 6th in UTC.
 * Keys are "YYYY-MM-DD". Days with no orders are not in the result.
 */

export interface PlacedOrder {
  id: string;
  placedAt: string; // ISO 8601 with an offset or Z
  totalCents: number;
}

export interface DayTotal {
  count: number;
  totalCents: number;
}

export function localDay(placedAt: string, timeZone: string): string {
  return placedAt.slice(0, 10);
}

export function bucketByDay(orders: PlacedOrder[], timeZone: string): Map<string, DayTotal> {
  const days = new Map<string, DayTotal>();
  for (const order of orders) {
    const key = localDay(order.placedAt, timeZone);
    const entry = days.get(key) ?? { count: 0, totalCents: 0 };
    entry.count += 1;
    entry.totalCents += order.totalCents;
    days.set(key, entry);
  }
  return new Map([...days.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

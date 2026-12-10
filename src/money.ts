/** Money helpers. Amounts are whole cents (integers) so nothing ever drifts. */

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Read a price typed as text (e.g. "12.50", "-3.07") into whole cents. Only spaces at the start and end are
 * removed; anything outside an optional minus, digits and an optional dot with one or two digits is refused.
 */
export function parseCents(text: string): number {
  if (typeof text !== "string") throw new RangeError("invalid amount");
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(text.replace(/^ +| +$/g, ""));
  if (!match) throw new RangeError("invalid amount");
  const cents = Number(match[2]) * 100 + Number((match[3] ?? "").padEnd(2, "0"));
  return match[1] === "-" && cents !== 0 ? -cents : cents;
}

/**
 * Split `totalCents` into `parts` shares that add up to the total exactly and differ from each other by
 * at most one cent (so nobody is asked to carry a bigger share than anyone else by more than a cent).
 */
export function splitEvenly(totalCents: number, parts: number): number[] {
  if (!Number.isInteger(totalCents) || totalCents < 0) throw new RangeError("totalCents must be a non-negative integer");
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError("parts must be a positive integer");
  const base = Math.floor(totalCents / parts);
  const shares = new Array<number>(parts).fill(base);
  shares[parts - 1] = totalCents - base * (parts - 1);
  return shares;
}

/** Apply a percentage (e.g. 12.5 for 12.5%) to an amount, rounding half up to the cent. */
export function percentOf(cents: number, percent: number): number {
  return Math.floor((cents * percent) / 100 + 0.5);
}

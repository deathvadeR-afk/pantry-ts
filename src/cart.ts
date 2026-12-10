/**
 * Shopping cart.
 *
 * A line is identified by its product (`sku`) AND its variant (size, colour, ...): a medium and a large of the same
 * shirt are two lines. Adding something that is already in the cart increases the quantity of that line and takes
 * the newest price. Quantities must be positive whole numbers.
 */

export interface CartLine {
  sku: string;
  variant?: string;
  quantity: number;
  unitCents: number;
}

export class Cart {
  private items: CartLine[] = [];

  add(line: CartLine): void {
    if (!Number.isInteger(line.quantity) || line.quantity < 1) throw new RangeError("quantity must be a positive integer");
    const existing = this.items.find((l) => l.sku === line.sku && l.variant === line.variant);
    if (existing) {
      existing.quantity += line.quantity;
      existing.unitCents = line.unitCents;
      return;
    }
    this.items.push({ ...line });
  }

  remove(sku: string, variant?: string): boolean {
    const before = this.items.length;
    this.items = this.items.filter((l) => !(l.sku === sku && l.variant === variant));
    return this.items.length !== before;
  }

  lines(): CartLine[] {
    return this.items.map((l) => ({ ...l }));
  }

  itemCount(): number {
    return this.items.reduce((n, l) => n + l.quantity, 0);
  }

  totalCents(): number {
    return this.items.reduce((sum, l) => sum + l.quantity * l.unitCents, 0);
  }
}

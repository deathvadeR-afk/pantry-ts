import { describe, expect, it } from "vitest";
import { bucketByDay, localDay } from "../src/dayBucket";

describe("localDay", () => {
  it("gives the calendar day", () => {
    expect(localDay("2026-10-05T12:00:00Z", "UTC")).toBe("2026-10-05");
  });
});

describe("bucketByDay", () => {
  it("groups orders by day and adds them up", () => {
    const days = bucketByDay(
      [
        { id: "a", placedAt: "2026-10-05T09:00:00Z", totalCents: 1000 },
        { id: "b", placedAt: "2026-10-05T15:30:00Z", totalCents: 250 },
        { id: "c", placedAt: "2026-10-06T10:00:00Z", totalCents: 700 },
      ],
      "UTC",
    );
    expect([...days.entries()]).toEqual([
      ["2026-10-05", { count: 2, totalCents: 1250 }],
      ["2026-10-06", { count: 1, totalCents: 700 }],
    ]);
  });

  it("lists days oldest first", () => {
    const days = bucketByDay(
      [
        { id: "late", placedAt: "2026-10-09T10:00:00Z", totalCents: 1 },
        { id: "early", placedAt: "2026-10-02T10:00:00Z", totalCents: 1 },
      ],
      "UTC",
    );
    expect([...days.keys()]).toEqual(["2026-10-02", "2026-10-09"]);
  });

  it("has no entry for a day with no orders", () => {
    expect(bucketByDay([], "UTC").size).toBe(0);
  });
});

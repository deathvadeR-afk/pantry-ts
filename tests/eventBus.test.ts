import { describe, expect, it } from "vitest";
import { EventBus } from "../src/eventBus";

type Events = { ping: number; pong: string };

describe("EventBus", () => {
  it("delivers to handlers in the order they were added", () => {
    const bus = new EventBus<Events>();
    const seen: string[] = [];
    bus.on("ping", (n) => seen.push(`a${n}`));
    bus.on("ping", (n) => seen.push(`b${n}`));
    expect(bus.emit("ping", 1)).toBe(2);
    expect(seen).toEqual(["a1", "b1"]);
  });

  it("only delivers to handlers of that event", () => {
    const bus = new EventBus<Events>();
    const seen: unknown[] = [];
    bus.on("pong", (s) => seen.push(s));
    bus.emit("ping", 1);
    expect(seen).toEqual([]);
  });

  it("stops delivering after unsubscribe", () => {
    const bus = new EventBus<Events>();
    const seen: number[] = [];
    const off = bus.on("ping", (n) => seen.push(n));
    bus.emit("ping", 1);
    off();
    bus.emit("ping", 2);
    expect(seen).toEqual([1]);
    expect(bus.listenerCount("ping")).toBe(0);
  });

  it("unsubscribing twice is harmless", () => {
    const bus = new EventBus<Events>();
    const off = bus.on("ping", () => undefined);
    off();
    expect(() => off()).not.toThrow();
  });

  it("once delivers a single time", () => {
    const bus = new EventBus<Events>();
    const seen: number[] = [];
    bus.once("ping", (n) => seen.push(n));
    bus.emit("ping", 1);
    bus.emit("ping", 2);
    expect(seen).toEqual([1]);
  });

  it("emitting with nobody listening delivers to nobody", () => {
    expect(new EventBus<Events>().emit("ping", 1)).toBe(0);
  });
});

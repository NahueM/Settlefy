import { describe, expect, expectTypeOf, it } from "vitest";

import { dateRange, entityId, isoDate, money, type ClientId, type CurrencyCode, type MinorUnitAmount } from "./index";

describe("Phase 1 domain value objects", () => {
  it("brands critical domain primitives", () => {
    const clientId = entityId<"Client">("client:123");
    const hourlyRate = money(12_500, "USD");

    expect(clientId).toBe("client:123");
    expect(hourlyRate).toEqual({ amountMinor: 12_500, currency: "USD" });
    expectTypeOf(clientId).toEqualTypeOf<ClientId>();
    expectTypeOf(hourlyRate.amountMinor).toEqualTypeOf<MinorUnitAmount>();
    expectTypeOf(hourlyRate.currency).toEqualTypeOf<CurrencyCode>();
  });

  it("rejects invalid money minor units and empty ids", () => {
    expect(() => money(10.5, "USD")).toThrow("Money minor units must be an integer.");
    expect(() => entityId<"Invoice">("   ")).toThrow("Entity id cannot be empty.");
  });

  it("accepts inclusive ISO date ranges and rejects reversed ranges", () => {
    const start = isoDate("2026-07-01");
    const end = isoDate("2026-07-31");

    expect(dateRange(start, end)).toEqual({ start, end });
    expect(dateRange(start, start)).toEqual({ start, end: start });
    expect(() => dateRange(end, start)).toThrow("Date range start must be before or equal to end.");
  });
});

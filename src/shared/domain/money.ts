import { brandValue, type Brand } from "./brands";

export const supportedCurrencyCodes = ["USD", "EUR", "ARS"] as const;

export type CurrencyCode = (typeof supportedCurrencyCodes)[number];
export type MinorUnitAmount = Brand<number, "MinorUnitAmount">;

export interface Money {
  readonly amountMinor: MinorUnitAmount;
  readonly currency: CurrencyCode;
}

export function minorUnits(value: number): MinorUnitAmount {
  if (!Number.isInteger(value)) {
    throw new Error("Money minor units must be an integer.");
  }

  return brandValue<number, "MinorUnitAmount">(value);
}

export function money(amountMinor: number, currency: CurrencyCode): Money {
  return {
    amountMinor: minorUnits(amountMinor),
    currency,
  } satisfies Money;
}

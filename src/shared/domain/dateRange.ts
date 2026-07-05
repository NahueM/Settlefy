import { brandValue, type Brand } from "./brands";

export type IsoDate = Brand<string, "IsoDate">;

export interface DateRange {
  readonly start: IsoDate;
  readonly end: IsoDate;
}

export function isoDate(value: string): IsoDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Date must use YYYY-MM-DD format.");
  }

  return brandValue<string, "IsoDate">(value);
}

export function dateRange(start: IsoDate, end: IsoDate): DateRange {
  if (start > end) {
    throw new Error("Date range start must be before or equal to end.");
  }

  return { start, end } satisfies DateRange;
}

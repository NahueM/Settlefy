import { brandValue, type Brand } from "./brands";

export type EntityId<TName extends string> = Brand<string, `${TName}Id`>;

export type ClientId = EntityId<"Client">;
export type WorkLogId = EntityId<"WorkLog">;
export type BillingPeriodId = EntityId<"BillingPeriod">;
export type InvoiceId = EntityId<"Invoice">;
export type SettingsId = EntityId<"Settings">;

export function entityId<TName extends string>(value: string): EntityId<TName> {
  if (value.trim().length === 0) {
    throw new Error("Entity id cannot be empty.");
  }

  return brandValue<string, `${TName}Id`>(value);
}

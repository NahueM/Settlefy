import { brandValue, type Brand } from "./brands";

export type InvoiceNumber = Brand<string, "InvoiceNumber">;

export function invoiceNumber(value: string): InvoiceNumber {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    throw new Error("Invoice number cannot be empty.");
  }

  return brandValue<string, "InvoiceNumber">(trimmed);
}

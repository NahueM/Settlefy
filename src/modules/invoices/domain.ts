import { domainError, money } from "../../shared/domain";
import type { BillingPeriod, Client, ContractorProfile, Invoice, InvoiceId, InvoiceItem, InvoiceNumber, Money, PaymentSettings, ProfileSettings, SettlementEmailDraft, TaxSettings, WorkLog } from "../../shared/domain";
import { calculateWorkLogTotal } from "../work-logs/domain";
import { getContractorProfile, getPaymentSettings, getTaxSettings } from "../settings";

export interface InvoiceDraftPreview {
  readonly type: "invoice";
  readonly clientId: Client["id"];
  readonly periodId: BillingPeriod["id"];
  readonly items: readonly InvoiceItem[];
  readonly subtotal: Money;
  readonly taxSettings: TaxSettings;
  readonly taxTotal: Money;
  readonly total: Money;
  readonly paymentSettings: PaymentSettings;
  readonly contractorProfile: ContractorProfile;
}

export interface SettlementEmailDraftPreview extends SettlementEmailDraft {
  readonly type: "settlement_email";
  readonly subtotal: Money;
  readonly paymentSettings: PaymentSettings;
}

export type BillingDraftPreview = InvoiceDraftPreview | SettlementEmailDraftPreview;

export function generateBillingDraftPreview(client: Client, period: BillingPeriod, logs: readonly WorkLog[], settings: ProfileSettings): BillingDraftPreview {
  if (client.billingMode === "informal_email") {
    return generateSettlementEmailDraft(client, period, logs, settings);
  }

  return generateInvoiceDraftPreview(client, period, logs, settings);
}

export function generateInvoiceDraftPreview(client: Client, period: BillingPeriod, logs: readonly WorkLog[], settings: ProfileSettings): InvoiceDraftPreview {
  assertClientPeriodMatch(client, period);
  const items = buildInvoiceItems(period, logs);
  const subtotal = sumItems(items, client.defaultHourlyRate.currency);
  const taxSettings = client.defaultTaxSettings ?? getTaxSettings(settings);
  const taxTotal = money(Math.round(subtotal.amountMinor * (taxSettings.rateBasisPoints / 10_000)), subtotal.currency);

  return {
    type: "invoice",
    clientId: client.id,
    periodId: period.id,
    items,
    subtotal,
    taxSettings,
    taxTotal,
    total: money(subtotal.amountMinor + taxTotal.amountMinor, subtotal.currency),
    paymentSettings: client.defaultPaymentSettings ?? getPaymentSettings(settings),
    contractorProfile: getContractorProfile(settings),
  } satisfies InvoiceDraftPreview;
}

export function generateSettlementEmailDraft(client: Client, period: BillingPeriod, logs: readonly WorkLog[], settings: ProfileSettings): SettlementEmailDraftPreview {
  assertClientPeriodMatch(client, period);
  const items = buildInvoiceItems(period, logs);
  const subtotal = sumItems(items, client.defaultHourlyRate.currency);
  const contractor = getContractorProfile(settings);
  const paymentSettings = client.defaultPaymentSettings ?? getPaymentSettings(settings);

  return {
    type: "settlement_email",
    clientId: client.id,
    periodId: period.id,
    subject: `Settlement for ${period.range.start} to ${period.range.end}`,
    body: [`Hi ${client.name},`, "", `Here is the settlement summary for ${period.range.start} to ${period.range.end}.`, `Total: ${formatMoney(subtotal)}`, paymentSettings.instructions ? `Payment: ${paymentSettings.instructions}` : undefined, "", `Thanks,`, contractor.displayName].filter(Boolean).join("\n"),
    subtotal,
    paymentSettings,
  } satisfies SettlementEmailDraftPreview;
}

export function createInvoiceFromPreview(id: InvoiceId, invoiceNumber: InvoiceNumber, preview: InvoiceDraftPreview): Invoice {
  return {
    id,
    clientId: preview.clientId,
    periodId: preview.periodId,
    invoiceNumber,
    status: "draft",
    items: preview.items,
    subtotal: preview.subtotal,
    taxTotal: preview.taxTotal,
    total: preview.total,
  } satisfies Invoice;
}

function buildInvoiceItems(period: BillingPeriod, logs: readonly WorkLog[]): readonly InvoiceItem[] {
  return logs
    .filter((log) => log.billingPeriodId === period.id && log.billable && log.status !== "void")
    .map((log) => ({
      description: log.task,
      quantityHours: log.hours,
      unitRate: log.hourlyRateSnapshot,
      total: calculateWorkLogTotal(log),
    }) satisfies InvoiceItem);
}

function sumItems(items: readonly InvoiceItem[], fallbackCurrency: Money["currency"]): Money {
  const currency = items[0]?.total.currency ?? fallbackCurrency;
  const amountMinor = items.reduce((total, item) => {
    if (item.total.currency !== currency) {
      throw domainError("invalid_value", "Invoice drafts require one currency.");
    }

    return total + item.total.amountMinor;
  }, 0);

  return money(amountMinor, currency);
}

function assertClientPeriodMatch(client: Client, period: BillingPeriod): void {
  if (period.clientId !== client.id) {
    throw domainError("invalid_value", "Billing period client must match draft client.");
  }
}

function formatMoney(value: Money): string {
  return `${value.currency} ${(value.amountMinor / 100).toFixed(2)}`;
}

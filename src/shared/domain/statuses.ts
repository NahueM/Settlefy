export const billingModes = ["informal_email", "invoice"] as const;
export type BillingMode = (typeof billingModes)[number];

export const workLogStatuses = ["draft", "ready", "billed", "void"] as const;
export type WorkLogStatus = (typeof workLogStatuses)[number];

export const billingPeriodStatuses = ["draft", "generated", "sent", "paid"] as const;
export type BillingPeriodStatus = (typeof billingPeriodStatuses)[number];

export const invoiceStatuses = ["draft", "sent", "paid", "void"] as const;
export type InvoiceStatus = (typeof invoiceStatuses)[number];

export const numberingModes = ["global", "per_client"] as const;
export type NumberingMode = (typeof numberingModes)[number];

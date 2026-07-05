import { dateRange, entityId, invoiceNumber, isoDate, money } from "../../shared/domain";
import type { BillingPeriod, Client, Invoice, WorkLog } from "../../shared/domain";

const demoClientId = entityId<"Client">("client:demo-acme");
const demoPeriodId = entityId<"BillingPeriod">("period:demo-june");

export const demoClient = {
  id: demoClientId,
  name: "Acme Studio",
  billingMode: "invoice",
  defaultHourlyRate: money(12_000, "USD"),
  active: true,
} satisfies Client;

export const demoWorkLogs = [
  {
    id: entityId<"WorkLog">("work-log:demo-onboarding"),
    clientId: demoClientId,
    workDate: isoDate("2026-07-01"),
    task: "Onboarding flow cleanup",
    hours: 3,
    billable: true,
    status: "ready",
    hourlyRateSnapshot: money(12_000, "USD"),
  },
  {
    id: entityId<"WorkLog">("work-log:demo-period"),
    clientId: demoClientId,
    workDate: isoDate("2026-06-28"),
    task: "Invoice template polish",
    hours: 2,
    billable: true,
    status: "billed",
    hourlyRateSnapshot: money(12_000, "USD"),
    billingPeriodId: demoPeriodId,
  },
] as const satisfies readonly WorkLog[];

export const demoBillingPeriods = [
  {
    id: demoPeriodId,
    clientId: demoClientId,
    range: dateRange(isoDate("2026-06-01"), isoDate("2026-06-30")),
    status: "generated",
  },
  {
    id: entityId<"BillingPeriod">("period:demo-july"),
    clientId: demoClientId,
    range: dateRange(isoDate("2026-07-01"), isoDate("2026-07-31")),
    status: "draft",
  },
] as const satisfies readonly BillingPeriod[];

export const demoInvoices = [
  {
    id: entityId<"Invoice">("invoice:demo-june"),
    clientId: demoClientId,
    periodId: demoPeriodId,
    invoiceNumber: invoiceNumber("INV-0001"),
    status: "sent",
    items: [
      {
        description: "Invoice template polish",
        quantityHours: 2,
        unitRate: money(12_000, "USD"),
        total: money(24_000, "USD"),
      },
    ],
    subtotal: money(24_000, "USD"),
    taxTotal: money(0, "USD"),
    total: money(24_000, "USD"),
  },
] as const satisfies readonly Invoice[];

import { describe, expect, it } from "vitest";

import { billingPeriodFixture, workLogFixture } from "../../test/fixtures/domainFixtures";
import { money, entityId, invoiceNumber } from "../../shared/domain";
import type { Invoice } from "../../shared/domain";
import { createDashboardSummary } from "./domain";

describe("createDashboardSummary", () => {
  it("summarizes outstanding unassigned billable work", () => {
    const summary = createDashboardSummary({
      workLogs: [
        workLogFixture({ id: entityId<"WorkLog">("work-log:ready"), hours: 2 }),
        workLogFixture({ id: entityId<"WorkLog">("work-log:assigned"), billingPeriodId: entityId<"BillingPeriod">("period:assigned") }),
        workLogFixture({ id: entityId<"WorkLog">("work-log:void"), status: "void" }),
        workLogFixture({ id: entityId<"WorkLog">("work-log:non-billable"), billable: false }),
      ],
      billingPeriods: [],
      invoices: [],
    });

    expect(summary.outstandingWork.billableLogCount).toBe(1);
    expect(summary.outstandingWork.billableHours).toBe(2);
    expect(summary.outstandingWork.subtotal).toEqual(money(20_000, "USD"));
  });

  it("counts periods by lifecycle status and totals unpaid invoices", () => {
    const invoice = invoiceFixture({ status: "sent", total: money(12_500, "USD") });
    const paidInvoice = invoiceFixture({ id: entityId<"Invoice">("invoice:paid"), status: "paid", total: money(90_000, "USD") });

    const summary = createDashboardSummary({
      workLogs: [],
      billingPeriods: [
        billingPeriodFixture({ status: "draft" }),
        billingPeriodFixture({ id: entityId<"BillingPeriod">("period:sent"), status: "sent" }),
        billingPeriodFixture({ id: entityId<"BillingPeriod">("period:paid"), status: "paid" }),
      ],
      invoices: [invoice, paidInvoice],
    });

    expect(summary.periodsByStatus).toEqual([
      { status: "draft", count: 1 },
      { status: "generated", count: 0 },
      { status: "sent", count: 1 },
      { status: "paid", count: 1 },
    ]);
    expect(summary.unpaidInvoices.invoiceCount).toBe(1);
    expect(summary.unpaidInvoices.total).toEqual(money(12_500, "USD"));
  });
});

function invoiceFixture(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: entityId<"Invoice">("invoice:fixture"),
    clientId: entityId<"Client">("client:fixture"),
    periodId: entityId<"BillingPeriod">("period:fixture"),
    invoiceNumber: invoiceNumber("INV-0001"),
    status: "draft",
    items: [],
    subtotal: money(0, "USD"),
    taxTotal: money(0, "USD"),
    total: money(0, "USD"),
    ...overrides,
  } satisfies Invoice;
}

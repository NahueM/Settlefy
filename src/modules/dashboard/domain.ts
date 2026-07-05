import type { BillingPeriod, BillingPeriodStatus, Invoice, InvoiceStatus, Money, WorkLog } from "../../shared/domain";
import { money } from "../../shared/domain";
import { calculateBillingPeriodTotals } from "../billing-periods/domain";
import { calculateWorkLogTotal } from "../work-logs/domain";

export interface OutstandingWorkSummary {
  readonly billableLogCount: number;
  readonly billableHours: number;
  readonly subtotal: Money;
}

export interface PeriodStatusSummary {
  readonly status: BillingPeriodStatus;
  readonly count: number;
}

export interface UnpaidInvoiceSummary {
  readonly invoiceCount: number;
  readonly total: Money;
}

export interface RecentActivityItem {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly tone: "neutral" | "success" | "warning";
}

export interface DashboardSummary {
  readonly outstandingWork: OutstandingWorkSummary;
  readonly periodsByStatus: readonly PeriodStatusSummary[];
  readonly unpaidInvoices: UnpaidInvoiceSummary;
  readonly recentActivity: readonly RecentActivityItem[];
}

export interface DashboardSummaryInput {
  readonly workLogs: readonly WorkLog[];
  readonly billingPeriods: readonly BillingPeriod[];
  readonly invoices: readonly Invoice[];
  readonly currency?: Money["currency"];
  readonly recentActivityLimit?: number;
}

const periodStatuses = ["draft", "generated", "sent", "paid"] as const satisfies readonly BillingPeriodStatus[];
export function createDashboardSummary(input: DashboardSummaryInput): DashboardSummary {
  const currency = input.currency ?? inferCurrency(input);
  const outstandingLogs = input.workLogs.filter(isOutstandingBillableLog);
  const unpaidInvoices = input.invoices.filter((invoice) => isUnpaidInvoiceStatus(invoice.status));

  return {
    outstandingWork: summarizeOutstandingWork(outstandingLogs, currency),
    periodsByStatus: periodStatuses.map((status) => ({
      status,
      count: input.billingPeriods.filter((period) => period.status === status).length,
    })),
    unpaidInvoices: {
      invoiceCount: unpaidInvoices.length,
      total: sumMoney(unpaidInvoices.map((invoice) => invoice.total), currency),
    },
    recentActivity: buildRecentActivity(input).slice(0, input.recentActivityLimit ?? 5),
  } satisfies DashboardSummary;
}

function summarizeOutstandingWork(logs: readonly WorkLog[], currency: Money["currency"]): OutstandingWorkSummary {
  return {
    billableLogCount: logs.length,
    billableHours: logs.reduce((total, log) => total + log.hours, 0),
    subtotal: sumMoney(logs.map(calculateWorkLogTotal), currency),
  } satisfies OutstandingWorkSummary;
}

function isOutstandingBillableLog(log: WorkLog): boolean {
  return log.billable && log.status !== "void" && !log.billingPeriodId;
}

function buildRecentActivity(input: DashboardSummaryInput): readonly RecentActivityItem[] {
  const workLogActivity = input.workLogs.map((log) => ({
    id: `work-log:${log.id}`,
    label: log.task,
    detail: log.billingPeriodId ? "Assigned to billing period" : "Outstanding billable work",
    tone: log.billingPeriodId ? "neutral" : "warning",
  }) satisfies RecentActivityItem);

  const periodActivity = input.billingPeriods.map((period) => {
    const totals = calculateBillingPeriodTotals(period, input.workLogs);

    return {
      id: `period:${period.id}`,
      label: `Period ${period.range.start} → ${period.range.end}`,
      detail: `${period.status} · ${formatMoney(totals.subtotal)}`,
      tone: period.status === "paid" ? "success" : "neutral",
    } satisfies RecentActivityItem;
  });

  const invoiceActivity = input.invoices.map((invoice) => ({
    id: `invoice:${invoice.id}`,
    label: `Invoice ${invoice.invoiceNumber}`,
    detail: `${invoice.status} · ${formatMoney(invoice.total)}`,
    tone: isUnpaidInvoiceStatus(invoice.status) ? "warning" : "success",
  }) satisfies RecentActivityItem);

  return [...invoiceActivity, ...periodActivity, ...workLogActivity];
}

function isUnpaidInvoiceStatus(status: InvoiceStatus): boolean {
  return status === "draft" || status === "sent";
}

function inferCurrency(input: DashboardSummaryInput): Money["currency"] {
  return input.invoices[0]?.total.currency
    ?? input.workLogs[0]?.hourlyRateSnapshot.currency
    ?? "USD";
}

function sumMoney(values: readonly Money[], currency: Money["currency"]): Money {
  const amountMinor = values.reduce((total, value) => {
    if (value.currency !== currency) {
      throw new Error("Dashboard summaries require one currency per view.");
    }

    return total + value.amountMinor;
  }, 0);

  return money(amountMinor, currency);
}

export function formatMoney(value: Money): string {
  return `${value.currency} ${(value.amountMinor / 100).toFixed(2)}`;
}

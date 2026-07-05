import { domainError, money } from "../../shared/domain";
import type { BillingPeriod, BillingPeriodId, BillingPeriodStatus, ClientId, DateRange, Money, WorkLog } from "../../shared/domain";
import { assignWorkLogToPeriod, calculateWorkLogTotal, unassignWorkLogFromPeriod } from "../work-logs/domain";

export interface CreateBillingPeriodInput {
  readonly id: BillingPeriodId;
  readonly clientId: ClientId;
  readonly range: DateRange;
  readonly status?: BillingPeriodStatus;
}

export interface UpdateBillingPeriodInput {
  readonly range?: DateRange;
  readonly status?: BillingPeriodStatus;
}

export interface BillingPeriodTotals {
  readonly periodId: BillingPeriodId;
  readonly currency: Money["currency"];
  readonly billableHours: number;
  readonly subtotal: Money;
}

export function createBillingPeriod(input: CreateBillingPeriodInput): BillingPeriod {
  return {
    id: input.id,
    clientId: input.clientId,
    range: input.range,
    status: input.status ?? "draft",
  } satisfies BillingPeriod;
}

export function updateBillingPeriod(period: BillingPeriod, input: UpdateBillingPeriodInput): BillingPeriod {
  assertPeriodEditable(period);

  return {
    ...period,
    range: input.range ?? period.range,
    status: input.status ?? period.status,
  } satisfies BillingPeriod;
}

export function markBillingPeriodStatus(period: BillingPeriod, status: BillingPeriodStatus): BillingPeriod {
  return {
    ...period,
    status,
  } satisfies BillingPeriod;
}

export function reopenBillingPeriod(period: BillingPeriod): BillingPeriod {
  return markBillingPeriodStatus(period, "draft");
}

export function assignLogToBillingPeriod(log: WorkLog, period: BillingPeriod): WorkLog {
  assertPeriodEditable(period);

  if (log.clientId !== period.clientId) {
    throw domainError("invalid_value", "Work log client must match billing period client.");
  }

  return assignWorkLogToPeriod(log, period.id);
}

export function unassignLogFromBillingPeriod(log: WorkLog, period: BillingPeriod): WorkLog {
  assertPeriodEditable(period);

  if (log.billingPeriodId !== period.id) {
    throw domainError("invalid_value", "Work log is not assigned to this billing period.");
  }

  return unassignWorkLogFromPeriod(log);
}

export function calculateBillingPeriodTotals(period: BillingPeriod, logs: readonly WorkLog[]): BillingPeriodTotals {
  const billableLogs = logs.filter((log) => log.billingPeriodId === period.id && log.billable && log.status !== "void");
  const firstBillable = billableLogs[0];
  const currency = firstBillable?.hourlyRateSnapshot.currency ?? "USD";

  const subtotalMinor = billableLogs.reduce((total, log) => {
    if (log.hourlyRateSnapshot.currency !== currency) {
      throw domainError("invalid_value", "Billing period totals require one currency.");
    }

    return total + calculateWorkLogTotal(log).amountMinor;
  }, 0);

  return {
    periodId: period.id,
    currency,
    billableHours: billableLogs.reduce((total, log) => total + log.hours, 0),
    subtotal: money(subtotalMinor, currency),
  } satisfies BillingPeriodTotals;
}

export function assertPeriodEditable(period: BillingPeriod): void {
  if (period.status === "paid") {
    throw domainError("period_locked", "Paid billing periods must be reopened before editing.");
  }
}

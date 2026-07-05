import { domainError, money } from "../../shared/domain";
import type { BillingPeriodId, Client, IsoDate, Money, WorkLog, WorkLogId, WorkLogStatus } from "../../shared/domain";

export interface CreateWorkLogInput {
  readonly id: WorkLogId;
  readonly client: Client;
  readonly workDate: IsoDate;
  readonly task: string;
  readonly description?: string;
  readonly referenceUrl?: string;
  readonly hours: number;
  readonly billable?: boolean;
  readonly status?: WorkLogStatus;
}

export interface UpdateWorkLogInput {
  readonly workDate?: IsoDate;
  readonly task?: string;
  readonly description?: string;
  readonly referenceUrl?: string;
  readonly hours?: number;
  readonly billable?: boolean;
  readonly status?: WorkLogStatus;
}

export function createWorkLog(input: CreateWorkLogInput): WorkLog {
  assertTask(input.task);
  assertHours(input.hours);

  return {
    id: input.id,
    clientId: input.client.id,
    workDate: input.workDate,
    task: input.task.trim(),
    ...(input.description ? { description: input.description.trim() } : {}),
    ...(input.referenceUrl ? { referenceUrl: input.referenceUrl.trim() } : {}),
    hours: input.hours,
    billable: input.billable ?? true,
    status: input.status ?? "ready",
    hourlyRateSnapshot: input.client.defaultHourlyRate,
  } satisfies WorkLog;
}

export function updateWorkLog(log: WorkLog, input: UpdateWorkLogInput): WorkLog {
  const task = input.task === undefined ? log.task : input.task.trim();
  const hours = input.hours ?? log.hours;
  const description = input.description === undefined ? log.description : input.description.trim() || undefined;
  const referenceUrl = input.referenceUrl === undefined ? log.referenceUrl : input.referenceUrl.trim() || undefined;

  assertTask(task);
  assertHours(hours);

  const { description: _description, referenceUrl: _referenceUrl, ...baseLog } = log;
  const updated = {
    ...baseLog,
    workDate: input.workDate ?? log.workDate,
    task,
    hours,
    billable: input.billable ?? log.billable,
    status: input.status ?? log.status,
  } satisfies WorkLog;

  return {
    ...updated,
    ...(description ? { description } : {}),
    ...(referenceUrl ? { referenceUrl } : {}),
  } satisfies WorkLog;
}

export function assignWorkLogToPeriod(log: WorkLog, periodId: BillingPeriodId): WorkLog {
  if (log.billingPeriodId && log.billingPeriodId !== periodId) {
    throw domainError("already_assigned", "Work log is already assigned to a billing period.");
  }

  return {
    ...log,
    billingPeriodId: periodId,
  } satisfies WorkLog;
}

export function unassignWorkLogFromPeriod(log: WorkLog): WorkLog {
  const { billingPeriodId: _billingPeriodId, ...unassigned } = log;
  return unassigned satisfies WorkLog;
}

export function calculateWorkLogTotal(log: Pick<WorkLog, "hours" | "hourlyRateSnapshot">): Money {
  assertHours(log.hours);
  return money(Math.round(log.hourlyRateSnapshot.amountMinor * log.hours), log.hourlyRateSnapshot.currency);
}

function assertTask(task: string): void {
  if (task.trim().length === 0) {
    throw domainError("invalid_value", "Work log task is required.");
  }
}

function assertHours(hours: number): void {
  if (!Number.isFinite(hours) || hours <= 0) {
    throw domainError("invalid_value", "Work log hours must be greater than zero.");
  }
}

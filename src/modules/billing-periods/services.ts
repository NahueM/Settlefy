import { domainError } from "../../shared/domain";
import type { BillingPeriod, BillingPeriodId, BillingPeriodRepository, BillingPeriodStatus, WorkLog, WorkLogId, WorkLogRepository } from "../../shared";
import { assignLogToBillingPeriod, calculateBillingPeriodTotals, createBillingPeriod, markBillingPeriodStatus, reopenBillingPeriod, unassignLogFromBillingPeriod, updateBillingPeriod } from "./domain";
import type { BillingPeriodTotals, CreateBillingPeriodInput, UpdateBillingPeriodInput } from "./domain";

export class BillingPeriodService {
  readonly #billingPeriods: BillingPeriodRepository;
  readonly #workLogs: WorkLogRepository;

  constructor(billingPeriods: BillingPeriodRepository, workLogs: WorkLogRepository) {
    this.#billingPeriods = billingPeriods;
    this.#workLogs = workLogs;
  }

  async create(input: CreateBillingPeriodInput): Promise<BillingPeriod> {
    const period = createBillingPeriod(input);
    await this.#billingPeriods.save(period);
    return period;
  }

  async update(id: BillingPeriodId, input: UpdateBillingPeriodInput): Promise<BillingPeriod> {
    const existing = await this.requirePeriod(id);
    const period = updateBillingPeriod(existing, input);
    await this.#billingPeriods.save(period);
    return period;
  }

  async setStatus(id: BillingPeriodId, status: BillingPeriodStatus): Promise<BillingPeriod> {
    const existing = await this.requirePeriod(id);
    const period = markBillingPeriodStatus(existing, status);
    await this.#billingPeriods.save(period);
    return period;
  }

  async reopen(id: BillingPeriodId): Promise<BillingPeriod> {
    const existing = await this.requirePeriod(id);
    const period = reopenBillingPeriod(existing);
    await this.#billingPeriods.save(period);
    return period;
  }

  async assignLog(periodId: BillingPeriodId, workLogId: WorkLogId): Promise<void> {
    const period = await this.requirePeriod(periodId);
    const log = await this.requireLog(workLogId);
    const assigned = assignLogToBillingPeriod(log, period);
    await this.#workLogs.save(assigned);
  }

  async unassignLog(periodId: BillingPeriodId, workLogId: WorkLogId): Promise<void> {
    const period = await this.requirePeriod(periodId);
    const log = await this.requireLog(workLogId);
    const unassigned = unassignLogFromBillingPeriod(log, period);
    await this.#workLogs.save(unassigned);
  }

  async totals(periodId: BillingPeriodId): Promise<BillingPeriodTotals> {
    const period = await this.requirePeriod(periodId);
    const logs = await this.#workLogs.listByBillingPeriod(period.id);
    return calculateBillingPeriodTotals(period, logs);
  }

  async requirePeriod(id: BillingPeriodId): Promise<BillingPeriod> {
    const period = await this.#billingPeriods.get(id);
    if (!period) {
      throw domainError("not_found", "Billing period not found.");
    }

    return period;
  }

  async requireLog(id: WorkLogId): Promise<WorkLog> {
    const log = await this.#workLogs.get(id);
    if (!log) {
      throw domainError("not_found", "Work log not found.");
    }

    return log;
  }
}

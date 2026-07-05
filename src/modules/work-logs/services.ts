import { domainError } from "../../shared/domain";
import type { BillingPeriodRepository, ClientId, ClientRepository, WorkLog, WorkLogId, WorkLogRepository } from "../../shared";
import { createWorkLog, updateWorkLog } from "./domain";
import type { CreateWorkLogInput, UpdateWorkLogInput } from "./domain";

export class WorkLogService {
  readonly #workLogs: WorkLogRepository;
  readonly #clients: ClientRepository;
  readonly #billingPeriods: BillingPeriodRepository;

  constructor(workLogs: WorkLogRepository, clients: ClientRepository, billingPeriods: BillingPeriodRepository) {
    this.#workLogs = workLogs;
    this.#clients = clients;
    this.#billingPeriods = billingPeriods;
  }

  async create(input: CreateWorkLogInput): Promise<WorkLog> {
    const client = await this.#clients.get(input.client.id);
    if (!client) {
      throw domainError("not_found", "Client not found.");
    }

    const log = createWorkLog({ ...input, client });
    await this.#workLogs.save(log);
    return log;
  }

  async update(id: WorkLogId, input: UpdateWorkLogInput): Promise<WorkLog> {
    const existing = await this.requireLog(id);
    await this.assertAssignedPeriodEditable(existing);

    const log = updateWorkLog(existing, input);
    await this.#workLogs.save(log);
    return log;
  }

  async listByClient(clientId: ClientId): Promise<readonly WorkLog[]> {
    return this.#workLogs.listByClient(clientId);
  }

  async requireLog(id: WorkLogId): Promise<WorkLog> {
    const log = await this.#workLogs.get(id);
    if (!log) {
      throw domainError("not_found", "Work log not found.");
    }

    return log;
  }

  async assertAssignedPeriodEditable(log: WorkLog): Promise<void> {
    if (!log.billingPeriodId) {
      return;
    }

    const period = await this.#billingPeriods.get(log.billingPeriodId);
    if (period?.status === "paid") {
      throw domainError("period_locked", "Paid billing periods must be reopened before editing assigned logs.");
    }
  }
}

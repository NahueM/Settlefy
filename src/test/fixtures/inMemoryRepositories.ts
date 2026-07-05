import { invoiceNumber } from "../../shared/domain";
import type { BillingPeriod, BillingPeriodId, BillingPeriodRepository, Client, ClientId, ClientRepository, Invoice, InvoiceId, InvoiceNumber, InvoiceNumberScope, InvoiceRepository, ProfileSettings, SettingsId, SettingsRepository, WorkLog, WorkLogId, WorkLogRepository } from "../../shared";

export class InMemorySettingsRepository implements SettingsRepository {
  readonly #settings = new Map<SettingsId, ProfileSettings>();
  #currentId: SettingsId | null = null;

  async get(id: SettingsId): Promise<ProfileSettings | null> {
    return this.#settings.get(id) ?? null;
  }

  async save(entity: ProfileSettings): Promise<void> {
    this.#settings.set(entity.id, entity);
    this.#currentId = entity.id;
  }

  async getCurrent(): Promise<ProfileSettings | null> {
    return this.#currentId ? this.#settings.get(this.#currentId) ?? null : null;
  }
}

export class InMemoryClientRepository implements ClientRepository {
  readonly #clients = new Map<ClientId, Client>();

  async get(id: ClientId): Promise<Client | null> {
    return this.#clients.get(id) ?? null;
  }

  async save(entity: Client): Promise<void> {
    this.#clients.set(entity.id, entity);
  }

  async archive(id: ClientId): Promise<Client | null> {
    const client = this.#clients.get(id);
    if (!client) {
      return null;
    }

    const archived = { ...client, active: false } satisfies Client;
    this.#clients.set(id, archived);
    return archived;
  }

  async listActive(): Promise<readonly Client[]> {
    return [...this.#clients.values()].filter((client) => client.active);
  }
}

export class InMemoryWorkLogRepository implements WorkLogRepository {
  readonly #workLogs = new Map<WorkLogId, WorkLog>();

  async get(id: WorkLogId): Promise<WorkLog | null> {
    return this.#workLogs.get(id) ?? null;
  }

  async save(entity: WorkLog): Promise<void> {
    this.#workLogs.set(entity.id, entity);
  }

  async listByClient(clientId: ClientId): Promise<readonly WorkLog[]> {
    return [...this.#workLogs.values()].filter((log) => log.clientId === clientId);
  }

  async listByBillingPeriod(periodId: BillingPeriodId): Promise<readonly WorkLog[]> {
    return [...this.#workLogs.values()].filter((log) => log.billingPeriodId === periodId);
  }
}

export class InMemoryBillingPeriodRepository implements BillingPeriodRepository {
  readonly #billingPeriods = new Map<BillingPeriodId, BillingPeriod>();

  async get(id: BillingPeriodId): Promise<BillingPeriod | null> {
    return this.#billingPeriods.get(id) ?? null;
  }

  async save(entity: BillingPeriod): Promise<void> {
    this.#billingPeriods.set(entity.id, entity);
  }

  async listByClient(clientId: ClientId): Promise<readonly BillingPeriod[]> {
    return [...this.#billingPeriods.values()].filter((period) => period.clientId === clientId);
  }
}

export class InMemoryInvoiceRepository implements InvoiceRepository {
  readonly #invoices = new Map<InvoiceId, Invoice>();
  readonly #globalNumbers = new Set<InvoiceNumber>();
  readonly #clientNumbers = new Map<ClientId, Set<InvoiceNumber>>();

  allocationCount = 0;

  async get(id: InvoiceId): Promise<Invoice | null> {
    return this.#invoices.get(id) ?? null;
  }

  async save(entity: Invoice): Promise<void> {
    this.#invoices.set(entity.id, entity);
  }

  async listByClient(clientId: ClientId): Promise<readonly Invoice[]> {
    return [...this.#invoices.values()].filter((invoice) => invoice.clientId === clientId);
  }

  async allocateNextNumber(scope: InvoiceNumberScope): Promise<InvoiceNumber> {
    this.allocationCount += 1;
    const usedNumbers = this.usedNumbers(scope);
    const prefix = scope.mode === "per_client" ? `${scope.clientId}-` : "INV-";
    const nextNumber = invoiceNumber(`${prefix}${String(usedNumbers.size + 1).padStart(4, "0")}`);
    usedNumbers.add(nextNumber);
    return nextNumber;
  }

  private usedNumbers(scope: InvoiceNumberScope): Set<InvoiceNumber> {
    if (scope.mode === "global") {
      return this.#globalNumbers;
    }

    const existing = this.#clientNumbers.get(scope.clientId);
    if (existing) {
      return existing;
    }

    const created = new Set<InvoiceNumber>();
    this.#clientNumbers.set(scope.clientId, created);
    return created;
  }
}

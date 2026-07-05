import { invoiceNumber } from "../../domain";
import type { BillingPeriod, Client, Invoice, InvoiceNumber, ProfileSettings, WorkLog } from "../../domain";
import type { BillingPeriodId, ClientId, InvoiceId, SettingsId, WorkLogId } from "../../domain/ids";
import type { BillingPeriodRepository, ClientRepository, InvoiceNumberScope, InvoiceRepository, SettingsRepository, WorkLogRepository } from "../repositories";
import type { UnitOfWork, UnitOfWorkFactory } from "../unitOfWork";
import { LocalStorageDatabaseAdapter, type StorageLike } from "./storage";

interface LocalPersistenceState {
  readonly settings: Record<string, ProfileSettings>;
  currentSettingsId: SettingsId | null;
  readonly clients: Record<string, Client>;
  readonly workLogs: Record<string, WorkLog>;
  readonly billingPeriods: Record<string, BillingPeriod>;
  readonly invoices: Record<string, Invoice>;
  readonly invoiceNumbers: {
    readonly global: InvoiceNumber[];
    readonly perClient: Record<string, InvoiceNumber[]>;
  };
}

export class LocalStorageUnitOfWorkFactory implements UnitOfWorkFactory {
  readonly adapter: LocalStorageDatabaseAdapter<LocalPersistenceState>;

  constructor(storage: StorageLike, key = "settlefy:local-first-billing") {
    this.adapter = new LocalStorageDatabaseAdapter(storage, key, createInitialState);
  }

  async run<TResult>(operation: (unitOfWork: UnitOfWork) => Promise<TResult>): Promise<TResult> {
    await this.adapter.open();
    return this.adapter.transact(async () => operation(createLocalUnitOfWork(this.adapter.getState())));
  }
}

function createInitialState(): LocalPersistenceState {
  return {
    settings: {},
    currentSettingsId: null,
    clients: {},
    workLogs: {},
    billingPeriods: {},
    invoices: {},
    invoiceNumbers: {
      global: [],
      perClient: {},
    },
  };
}

function createLocalUnitOfWork(state: LocalPersistenceState): UnitOfWork {
  return {
    clients: new LocalClientRepository(state),
    workLogs: new LocalWorkLogRepository(state),
    billingPeriods: new LocalBillingPeriodRepository(state),
    invoices: new LocalInvoiceRepository(state),
    settings: new LocalSettingsRepository(state),
  };
}

class LocalSettingsRepository implements SettingsRepository {
  constructor(private readonly state: LocalPersistenceState) {}

  async get(id: SettingsId): Promise<ProfileSettings | null> {
    return this.state.settings[id] ?? null;
  }

  async save(entity: ProfileSettings): Promise<void> {
    this.state.settings[entity.id] = entity;
    this.state.currentSettingsId = entity.id;
  }

  async getCurrent(): Promise<ProfileSettings | null> {
    return this.state.currentSettingsId ? this.state.settings[this.state.currentSettingsId] ?? null : null;
  }
}

class LocalClientRepository implements ClientRepository {
  constructor(private readonly state: LocalPersistenceState) {}

  async get(id: ClientId): Promise<Client | null> {
    return this.state.clients[id] ?? null;
  }

  async save(entity: Client): Promise<void> {
    this.state.clients[entity.id] = entity;
  }

  async archive(id: ClientId): Promise<Client | null> {
    const client = this.state.clients[id];
    if (!client) {
      return null;
    }

    const archived = { ...client, active: false } satisfies Client;
    this.state.clients[id] = archived;
    return archived;
  }

  async listActive(): Promise<readonly Client[]> {
    return Object.values(this.state.clients).filter((client) => client.active);
  }
}

class LocalWorkLogRepository implements WorkLogRepository {
  constructor(private readonly state: LocalPersistenceState) {}

  async get(id: WorkLogId): Promise<WorkLog | null> {
    return this.state.workLogs[id] ?? null;
  }

  async save(entity: WorkLog): Promise<void> {
    this.state.workLogs[entity.id] = entity;
  }

  async listByClient(clientId: ClientId): Promise<readonly WorkLog[]> {
    return Object.values(this.state.workLogs).filter((workLog) => workLog.clientId === clientId);
  }

  async listByBillingPeriod(periodId: BillingPeriodId): Promise<readonly WorkLog[]> {
    return Object.values(this.state.workLogs).filter((workLog) => workLog.billingPeriodId === periodId);
  }
}

class LocalBillingPeriodRepository implements BillingPeriodRepository {
  constructor(private readonly state: LocalPersistenceState) {}

  async get(id: BillingPeriodId): Promise<BillingPeriod | null> {
    return this.state.billingPeriods[id] ?? null;
  }

  async save(entity: BillingPeriod): Promise<void> {
    this.state.billingPeriods[entity.id] = entity;
  }

  async listByClient(clientId: ClientId): Promise<readonly BillingPeriod[]> {
    return Object.values(this.state.billingPeriods).filter((period) => period.clientId === clientId);
  }
}

class LocalInvoiceRepository implements InvoiceRepository {
  constructor(private readonly state: LocalPersistenceState) {}

  async get(id: InvoiceId): Promise<Invoice | null> {
    return this.state.invoices[id] ?? null;
  }

  async save(entity: Invoice): Promise<void> {
    this.state.invoices[entity.id] = entity;
  }

  async listByClient(clientId: ClientId): Promise<readonly Invoice[]> {
    return Object.values(this.state.invoices).filter((invoice) => invoice.clientId === clientId);
  }

  async allocateNextNumber(scope: InvoiceNumberScope): Promise<InvoiceNumber> {
    const usedNumbers = this.usedNumbers(scope);
    const prefix = scope.mode === "per_client" ? `${scope.clientId}-` : "INV-";
    const nextNumber = invoiceNumber(`${prefix}${String(usedNumbers.length + 1).padStart(4, "0")}`);
    usedNumbers.push(nextNumber);
    return nextNumber;
  }

  private usedNumbers(scope: InvoiceNumberScope): InvoiceNumber[] {
    if (scope.mode === "global") {
      return this.state.invoiceNumbers.global;
    }

    const existing = this.state.invoiceNumbers.perClient[scope.clientId];
    if (existing) {
      return existing;
    }

    const created: InvoiceNumber[] = [];
    this.state.invoiceNumbers.perClient[scope.clientId] = created;
    return created;
  }
}

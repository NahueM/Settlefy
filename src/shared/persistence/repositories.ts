import type { BillingPeriod, Client, Invoice, ProfileSettings, WorkLog } from "../domain/entities";
import type { BillingPeriodId, ClientId, InvoiceId, SettingsId, WorkLogId } from "../domain/ids";
import type { InvoiceNumber } from "../domain/invoiceNumber";

export type InvoiceNumberScope =
  | { readonly mode: "global" }
  | { readonly mode: "per_client"; readonly clientId: ClientId };

export interface Repository<TEntity, TId> {
  get(id: TId): Promise<TEntity | null>;
  save(entity: TEntity): Promise<void>;
}

export interface ClientRepository extends Repository<Client, ClientId> {
  archive(id: ClientId): Promise<Client | null>;
  listActive(): Promise<readonly Client[]>;
}

export interface WorkLogRepository extends Repository<WorkLog, WorkLogId> {
  listByClient(clientId: ClientId): Promise<readonly WorkLog[]>;
  listByBillingPeriod(periodId: BillingPeriodId): Promise<readonly WorkLog[]>;
}

export interface BillingPeriodRepository extends Repository<BillingPeriod, BillingPeriodId> {
  listByClient(clientId: ClientId): Promise<readonly BillingPeriod[]>;
}

export interface InvoiceRepository extends Repository<Invoice, InvoiceId> {
  listByClient(clientId: ClientId): Promise<readonly Invoice[]>;
  allocateNextNumber(scope: InvoiceNumberScope): Promise<InvoiceNumber>;
}

export interface SettingsRepository extends Repository<ProfileSettings, SettingsId> {
  getCurrent(): Promise<ProfileSettings | null>;
}

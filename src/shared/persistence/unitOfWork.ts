import type { BillingPeriodRepository, ClientRepository, InvoiceRepository, SettingsRepository, WorkLogRepository } from "./repositories";

export interface UnitOfWork {
  readonly clients: ClientRepository;
  readonly workLogs: WorkLogRepository;
  readonly billingPeriods: BillingPeriodRepository;
  readonly invoices: InvoiceRepository;
  readonly settings: SettingsRepository;
}

export interface UnitOfWorkFactory {
  run<TResult>(operation: (unitOfWork: UnitOfWork) => Promise<TResult>): Promise<TResult>;
}

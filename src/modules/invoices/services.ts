import { domainError } from "../../shared/domain";
import type { BillingPeriod, BillingPeriodId, BillingPeriodRepository, Client, ClientRepository, Invoice, InvoiceId, InvoiceNumberScope, InvoiceRepository, SettingsRepository, WorkLogRepository } from "../../shared";
import { createInvoiceFromPreview, generateBillingDraftPreview } from "./domain";
import type { BillingDraftPreview } from "./domain";

export interface SaveInvoiceDraftInput {
  readonly id: InvoiceId;
  readonly periodId: BillingPeriodId;
}

export class BillingGenerationService {
  readonly #clients: ClientRepository;
  readonly #billingPeriods: BillingPeriodRepository;
  readonly #workLogs: WorkLogRepository;
  readonly #invoices: InvoiceRepository;
  readonly #settings: SettingsRepository;

  constructor(clients: ClientRepository, billingPeriods: BillingPeriodRepository, workLogs: WorkLogRepository, invoices: InvoiceRepository, settings: SettingsRepository) {
    this.#clients = clients;
    this.#billingPeriods = billingPeriods;
    this.#workLogs = workLogs;
    this.#invoices = invoices;
    this.#settings = settings;
  }

  async preview(periodId: BillingPeriodId): Promise<BillingDraftPreview> {
    const period = await this.requirePeriod(periodId);
    const client = await this.requireClient(period.clientId);
    const settings = await this.#settings.getCurrent();
    if (!settings) {
      throw domainError("not_found", "Current settings are required before generating billing drafts.");
    }

    const logs = await this.#workLogs.listByBillingPeriod(period.id);
    return generateBillingDraftPreview(client, period, logs, settings);
  }

  async saveInvoiceDraft(input: SaveInvoiceDraftInput): Promise<Invoice> {
    const period = await this.requirePeriod(input.periodId);
    const client = await this.requireClient(period.clientId);
    const settings = await this.#settings.getCurrent();
    if (!settings) {
      throw domainError("not_found", "Current settings are required before saving invoice drafts.");
    }

    const logs = await this.#workLogs.listByBillingPeriod(period.id);
    const preview = generateBillingDraftPreview(client, period, logs, settings);
    if (preview.type !== "invoice") {
      throw domainError("invalid_value", "Only invoice-mode billing drafts can be saved as invoices.");
    }

    const invoiceNumber = await this.#invoices.allocateNextNumber(numberingScope(settings.numberingMode, client));
    const invoice = createInvoiceFromPreview(input.id, invoiceNumber, preview);
    await this.#invoices.save(invoice);
    return invoice;
  }

  async requirePeriod(id: BillingPeriodId): Promise<BillingPeriod> {
    const period = await this.#billingPeriods.get(id);
    if (!period) {
      throw domainError("not_found", "Billing period not found.");
    }

    return period;
  }

  async requireClient(id: Client["id"]): Promise<Client> {
    const client = await this.#clients.get(id);
    if (!client) {
      throw domainError("not_found", "Client not found.");
    }

    return client;
  }
}

function numberingScope(mode: "global" | "per_client", client: Client): InvoiceNumberScope {
  return mode === "per_client" ? { mode, clientId: client.id } : { mode };
}

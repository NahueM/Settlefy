import { describe, expect, it } from "vitest";

import { BillingPeriodService, toCreateBillingPeriodInput } from "../billing-periods";
import { ClientService, toCreateClientInput } from "../clients";
import { toSettingsDraft } from "../settings";
import { SettingsService } from "../settings";
import { toCreateWorkLogInput, WorkLogService } from "../work-logs";
import { BillingGenerationService } from "./index";
import { entityId, invoiceNumber, money } from "../../shared/domain";
import { InMemoryBillingPeriodRepository, InMemoryClientRepository, InMemoryInvoiceRepository, InMemorySettingsRepository, InMemoryWorkLogRepository } from "../../test/fixtures/inMemoryRepositories";

describe("billing generation", () => {
  it("selects settlement email drafts or invoice drafts from the client billing mode", async () => {
    const { billing, clients, periods, settings, workLogs } = setupServices();
    await saveSettings(settings);
    const settlementClient = await clients.create(toCreateClientInput({ id: "client:settlement", name: "Settlement Co", billingMode: "informal_email" }));
    const invoiceClient = await clients.create(toCreateClientInput({ id: "client:invoice", name: "Invoice Co", billingMode: "invoice" }));
    const settlementPeriod = await createPeriodWithLog(periods, workLogs, settlementClient, "period:settlement", "work-log:settlement");
    const invoicePeriod = await createPeriodWithLog(periods, workLogs, invoiceClient, "period:invoice", "work-log:invoice");

    await expect(billing.preview(settlementPeriod.id)).resolves.toMatchObject({ type: "settlement_email", clientId: settlementClient.id });
    await expect(billing.preview(invoicePeriod.id)).resolves.toMatchObject({ type: "invoice", clientId: invoiceClient.id, total: money(11_000, "USD") });
  });

  it("keeps preview generation free of invoice-number allocation and persistence side effects", async () => {
    const { billing, clients, invoiceRepository, periods, settings, workLogs } = setupServices();
    await saveSettings(settings);
    const client = await clients.create(toCreateClientInput({ id: "client:preview", name: "Preview LLC", billingMode: "invoice" }));
    const period = await createPeriodWithLog(periods, workLogs, client, "period:preview", "work-log:preview");

    const preview = await billing.preview(period.id);

    expect(preview).toMatchObject({ type: "invoice", clientId: client.id });
    expect(invoiceRepository.allocationCount).toBe(0);
    await expect(invoiceRepository.listByClient(client.id)).resolves.toEqual([]);
  });

  it("allocates unique invoice numbers only when saving invoice drafts", async () => {
    const { billing, clients, invoiceRepository, periods, settings, workLogs } = setupServices();
    await saveSettings(settings, "per_client");
    const firstClient = await clients.create(toCreateClientInput({ id: "client:first", name: "First LLC", billingMode: "invoice" }));
    const secondClient = await clients.create(toCreateClientInput({ id: "client:second", name: "Second LLC", billingMode: "invoice" }));
    const firstPeriod = await createPeriodWithLog(periods, workLogs, firstClient, "period:first", "work-log:first");
    const secondPeriod = await createPeriodWithLog(periods, workLogs, firstClient, "period:second", "work-log:second");
    const otherClientPeriod = await createPeriodWithLog(periods, workLogs, secondClient, "period:other-client", "work-log:other-client");

    await billing.preview(firstPeriod.id);
    const firstInvoice = await billing.saveInvoiceDraft({ id: entityId<"Invoice">("invoice:first"), periodId: firstPeriod.id });
    const secondInvoice = await billing.saveInvoiceDraft({ id: entityId<"Invoice">("invoice:second"), periodId: secondPeriod.id });
    const otherClientInvoice = await billing.saveInvoiceDraft({ id: entityId<"Invoice">("invoice:other-client"), periodId: otherClientPeriod.id });

    expect(invoiceRepository.allocationCount).toBe(3);
    expect(firstInvoice.invoiceNumber).toBe(invoiceNumber("client:first-0001"));
    expect(secondInvoice.invoiceNumber).toBe(invoiceNumber("client:first-0002"));
    expect(otherClientInvoice.invoiceNumber).toBe(invoiceNumber("client:second-0001"));
    expect(new Set([firstInvoice.invoiceNumber, secondInvoice.invoiceNumber]).size).toBe(2);
  });
});

function setupServices(): {
  readonly billing: BillingGenerationService;
  readonly clients: ClientService;
  readonly invoiceRepository: InMemoryInvoiceRepository;
  readonly periods: BillingPeriodService;
  readonly settings: SettingsService;
  readonly workLogs: WorkLogService;
} {
  const settingsRepository = new InMemorySettingsRepository();
  const clientRepository = new InMemoryClientRepository();
  const workLogRepository = new InMemoryWorkLogRepository();
  const billingPeriodRepository = new InMemoryBillingPeriodRepository();
  const invoiceRepository = new InMemoryInvoiceRepository();

  return {
    billing: new BillingGenerationService(clientRepository, billingPeriodRepository, workLogRepository, invoiceRepository, settingsRepository),
    clients: new ClientService(clientRepository, settingsRepository),
    invoiceRepository,
    periods: new BillingPeriodService(billingPeriodRepository, workLogRepository),
    settings: new SettingsService(settingsRepository),
    workLogs: new WorkLogService(workLogRepository, clientRepository, billingPeriodRepository),
  };
}

async function saveSettings(settings: SettingsService, numberingMode: "global" | "per_client" = "global"): Promise<void> {
  await settings.saveCurrent(
    toSettingsDraft({
      contractorDisplayName: "Nahue Dev",
      paymentInstructions: "Wire transfer",
      paymentDueDays: 14,
      taxLabel: "VAT",
      taxRateBasisPoints: 1_000,
      numberingMode,
      defaultCurrency: "USD",
      defaultHourlyRateMinor: 10_000,
      defaultBillingMode: "invoice",
    }),
  );
}

async function createPeriodWithLog(periods: BillingPeriodService, workLogs: WorkLogService, client: Parameters<typeof toCreateWorkLogInput>[1], periodId: string, workLogId: string) {
  const log = await workLogs.create(toCreateWorkLogInput({ id: workLogId, workDate: "2026-07-04", task: "Billable work", hours: 1 }, client));
  const period = await periods.create(toCreateBillingPeriodInput({ id: periodId, clientId: client.id, startDate: "2026-07-01", endDate: "2026-07-31" }));
  await periods.assignLog(period.id, log.id);
  return period;
}

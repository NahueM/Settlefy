import { describe, expect, it } from "vitest";

import { BillingPeriodService, toCreateBillingPeriodInput } from "./index";
import { ClientService, toCreateClientInput } from "../clients";
import { toSettingsDraft } from "../settings";
import { SettingsService } from "../settings";
import { toCreateWorkLogInput, WorkLogService } from "../work-logs";
import { money } from "../../shared/domain";
import { InMemoryBillingPeriodRepository, InMemoryClientRepository, InMemorySettingsRepository, InMemoryWorkLogRepository } from "../../test/fixtures/inMemoryRepositories";

describe("work logs and billing periods", () => {
  it("keeps each work log rate snapshot when client rates change", async () => {
    const { clients, periods, settings, workLogs } = setupServices();
    await saveSettings(settings, 10_000);
    const client = await clients.create(toCreateClientInput({ id: "client:snapshot", name: "Snapshot LLC" }));
    const firstLog = await workLogs.create(
      toCreateWorkLogInput(
        {
          id: "work-log:old-rate",
          workDate: "2026-07-01",
          task: "Initial feature",
          hours: 2,
        },
        client,
      ),
    );

    const changedClient = await clients.update(client.id, { defaultHourlyRate: money(20_000, "USD") });
    const period = await periods.create(toCreateBillingPeriodInput({ id: "period:snapshot", clientId: client.id, startDate: "2026-07-01", endDate: "2026-07-31" }));
    await periods.assignLog(period.id, firstLog.id);

    expect(changedClient.defaultHourlyRate).toEqual(money(20_000, "USD"));
    expect(firstLog.hourlyRateSnapshot).toEqual(money(10_000, "USD"));
    await expect(periods.totals(period.id)).resolves.toMatchObject({ subtotal: money(20_000, "USD") });
  });

  it("rejects assigning a work log to a second period before unassignment", async () => {
    const { clients, periods, settings, workLogs, workLogRepository } = setupServices();
    await saveSettings(settings, 12_000);
    const client = await clients.create(toCreateClientInput({ id: "client:assign", name: "Assign Co" }));
    const log = await workLogs.create(toCreateWorkLogInput({ id: "work-log:assign", workDate: "2026-07-03", task: "One period", hours: 1 }, client));
    const firstPeriod = await periods.create(toCreateBillingPeriodInput({ id: "period:first", clientId: client.id, startDate: "2026-07-01", endDate: "2026-07-15" }));
    const secondPeriod = await periods.create(toCreateBillingPeriodInput({ id: "period:second", clientId: client.id, startDate: "2026-07-16", endDate: "2026-07-31" }));

    await periods.assignLog(firstPeriod.id, log.id);

    await expect(periods.assignLog(secondPeriod.id, log.id)).rejects.toMatchObject({ code: "already_assigned" });
    await expect(workLogRepository.get(log.id)).resolves.toMatchObject({ billingPeriodId: firstPeriod.id });
  });

  it("generates totals from assigned billable logs only", async () => {
    const { clients, periods, settings, workLogs } = setupServices();
    await saveSettings(settings, 10_000);
    const client = await clients.create(toCreateClientInput({ id: "client:totals", name: "Totals Ltd" }));
    const billable = await workLogs.create(toCreateWorkLogInput({ id: "work-log:billable", workDate: "2026-07-04", task: "Billable", hours: 1.5 }, client));
    const nonBillable = await workLogs.create(toCreateWorkLogInput({ id: "work-log:free", workDate: "2026-07-05", task: "Free support", hours: 10, billable: false }, client));
    const period = await periods.create(toCreateBillingPeriodInput({ id: "period:totals", clientId: client.id, startDate: "2026-07-01", endDate: "2026-07-31" }));

    await periods.assignLog(period.id, billable.id);
    await periods.assignLog(period.id, nonBillable.id);

    await expect(periods.totals(period.id)).resolves.toEqual({
      periodId: period.id,
      currency: "USD",
      billableHours: 1.5,
      subtotal: money(15_000, "USD"),
    });
  });

  it("locks assigned log and assignment edits while a period is paid until reopened", async () => {
    const { clients, periods, settings, workLogs, workLogRepository } = setupServices();
    await saveSettings(settings, 10_000);
    const client = await clients.create(toCreateClientInput({ id: "client:locked", name: "Locked Inc" }));
    const log = await workLogs.create(toCreateWorkLogInput({ id: "work-log:locked", workDate: "2026-07-06", task: "Locked task", hours: 2 }, client));
    const period = await periods.create(toCreateBillingPeriodInput({ id: "period:locked", clientId: client.id, startDate: "2026-07-01", endDate: "2026-07-31" }));

    await periods.assignLog(period.id, log.id);
    await periods.setStatus(period.id, "paid");

    await expect(workLogs.update(log.id, { hours: 3 })).rejects.toMatchObject({ code: "period_locked" });
    await expect(periods.unassignLog(period.id, log.id)).rejects.toMatchObject({ code: "period_locked" });

    await periods.reopen(period.id);
    await periods.unassignLog(period.id, log.id);
    await expect(workLogRepository.get(log.id)).resolves.not.toHaveProperty("billingPeriodId");
  });
});

function setupServices(): {
  readonly clients: ClientService;
  readonly periods: BillingPeriodService;
  readonly settings: SettingsService;
  readonly workLogs: WorkLogService;
  readonly workLogRepository: InMemoryWorkLogRepository;
} {
  const settingsRepository = new InMemorySettingsRepository();
  const clientRepository = new InMemoryClientRepository();
  const workLogRepository = new InMemoryWorkLogRepository();
  const billingPeriodRepository = new InMemoryBillingPeriodRepository();

  return {
    clients: new ClientService(clientRepository, settingsRepository),
    periods: new BillingPeriodService(billingPeriodRepository, workLogRepository),
    settings: new SettingsService(settingsRepository),
    workLogs: new WorkLogService(workLogRepository, clientRepository, billingPeriodRepository),
    workLogRepository,
  };
}

async function saveSettings(settings: SettingsService, hourlyRateMinor: number): Promise<void> {
  await settings.saveCurrent(
    toSettingsDraft({
      contractorDisplayName: "Nahue Dev",
      paymentInstructions: "Wire transfer",
      paymentDueDays: 14,
      taxLabel: "VAT",
      taxRateBasisPoints: 0,
      numberingMode: "global",
      defaultCurrency: "USD",
      defaultHourlyRateMinor: hourlyRateMinor,
      defaultBillingMode: "invoice",
    }),
  );
}

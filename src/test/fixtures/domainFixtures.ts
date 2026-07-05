import { dateRange, entityId, isoDate, money, type BillingPeriod, type Client, type ProfileSettings, type WorkLog } from "../../shared/domain";

export function contractorSettingsFixture(overrides: Partial<ProfileSettings> = {}): ProfileSettings {
  return {
    id: entityId<"Settings">("settings:default"),
    contractorName: "Settlefy Contractor",
    defaultCurrency: "USD",
    defaultHourlyRate: money(10_000, "USD"),
    numberingMode: "global",
    ...overrides,
  } satisfies ProfileSettings;
}

export function clientFixture(overrides: Partial<Client> = {}): Client {
  return {
    id: entityId<"Client">("client:fixture"),
    name: "Fixture Client",
    billingMode: "invoice",
    defaultHourlyRate: money(10_000, "USD"),
    active: true,
    ...overrides,
  } satisfies Client;
}

export function billingPeriodFixture(overrides: Partial<BillingPeriod> = {}): BillingPeriod {
  return {
    id: entityId<"BillingPeriod">("period:fixture"),
    clientId: entityId<"Client">("client:fixture"),
    range: dateRange(isoDate("2026-07-01"), isoDate("2026-07-31")),
    status: "draft",
    ...overrides,
  } satisfies BillingPeriod;
}

export function workLogFixture(overrides: Partial<WorkLog> = {}): WorkLog {
  return {
    id: entityId<"WorkLog">("work-log:fixture"),
    clientId: entityId<"Client">("client:fixture"),
    workDate: isoDate("2026-07-04"),
    task: "Fixture task",
    hours: 1,
    billable: true,
    status: "ready",
    hourlyRateSnapshot: money(10_000, "USD"),
    ...overrides,
  } satisfies WorkLog;
}

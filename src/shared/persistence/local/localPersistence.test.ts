import { describe, expect, it } from "vitest";

import { billingPeriodFixture, clientFixture, contractorSettingsFixture, workLogFixture } from "../../../test/fixtures/domainFixtures";
import { currentSchemaVersion } from "../schema";
import { LocalStorageUnitOfWorkFactory, type LocalPersistenceEnvelope, type StorageLike } from "./index";
import { entityId, invoiceNumber, money, type Invoice } from "../../domain";

describe("local persistence adapter", () => {
  it("rehydrates saved local data when repositories are reinstantiated from the same storage key", async () => {
    const storage = new InMemoryStorage();
    const key = "settlefy:test:restart";
    const firstSession = new LocalStorageUnitOfWorkFactory(storage, key);
    const settings = contractorSettingsFixture({ id: entityId<"Settings">("settings:restart") });
    const client = clientFixture({ id: entityId<"Client">("client:restart"), name: "Restart Co" });
    const period = billingPeriodFixture({ id: entityId<"BillingPeriod">("period:restart"), clientId: client.id });
    const workLog = workLogFixture({ id: entityId<"WorkLog">("work-log:restart"), clientId: client.id, billingPeriodId: period.id });
    const invoice: Invoice = {
      id: entityId<"Invoice">("invoice:restart"),
      clientId: client.id,
      periodId: period.id,
      invoiceNumber: invoiceNumber("INV-0001"),
      status: "draft",
      items: [],
      subtotal: money(0, "USD"),
      taxTotal: money(0, "USD"),
      total: money(0, "USD"),
    };

    await firstSession.run(async (unitOfWork) => {
      await unitOfWork.settings.save(settings);
      await unitOfWork.clients.save(client);
      await unitOfWork.billingPeriods.save(period);
      await unitOfWork.workLogs.save(workLog);
      await unitOfWork.invoices.save(invoice);
    });

    const reopenedSession = new LocalStorageUnitOfWorkFactory(storage, key);

    await reopenedSession.run(async (unitOfWork) => {
      await expect(unitOfWork.settings.getCurrent()).resolves.toEqual(settings);
      await expect(unitOfWork.clients.get(client.id)).resolves.toEqual(client);
      await expect(unitOfWork.billingPeriods.get(period.id)).resolves.toEqual(period);
      await expect(unitOfWork.workLogs.get(workLog.id)).resolves.toEqual(workLog);
      await expect(unitOfWork.invoices.get(invoice.id)).resolves.toEqual(invoice);
    });
  });

  it("loads current schema metadata without mutating supported stored data", async () => {
    const storage = new InMemoryStorage();
    const key = "settlefy:test:schema-current";
    const session = new LocalStorageUnitOfWorkFactory(storage, key);

    await session.run(async (unitOfWork) => {
      await unitOfWork.settings.save(contractorSettingsFixture());
    });
    const storedBeforeReopen = storage.getItem(key);
    const reopenedSession = new LocalStorageUnitOfWorkFactory(storage, key);

    await reopenedSession.adapter.open();

    await expect(reopenedSession.adapter.getSchemaMetadata()).resolves.toEqual({ version: currentSchemaVersion });
    expect(storage.getItem(key)).toBe(storedBeforeReopen);
  });

  it("reports incompatible schema versions without mutating local storage", async () => {
    const storage = new InMemoryStorage();
    const key = "settlefy:test:schema-incompatible";
    const incompatibleEnvelope: LocalPersistenceEnvelope<unknown> = {
      metadata: {
        version: currentSchemaVersion + 1,
      },
      state: {
        sentinel: "do-not-mutate",
      },
    };
    const rawEnvelope = JSON.stringify(incompatibleEnvelope);
    storage.setItem(key, rawEnvelope);
    const session = new LocalStorageUnitOfWorkFactory(storage, key);

    await expect(session.adapter.open()).rejects.toMatchObject({ code: "schema_incompatible" });
    await expect(session.adapter.getSchemaMetadata()).resolves.toEqual({ version: currentSchemaVersion + 1 });
    expect(storage.getItem(key)).toBe(rawEnvelope);
  });
});

class InMemoryStorage implements StorageLike {
  readonly #items = new Map<string, string>();

  getItem(key: string): string | null {
    return this.#items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.#items.set(key, value);
  }

  removeItem(key: string): void {
    this.#items.delete(key);
  }
}

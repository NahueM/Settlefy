import { describe, expect, it } from "vitest";

import { ClientService, toCreateClientInput } from "./index";
import { toSettingsDraft } from "../settings";
import { SettingsService } from "../settings";
import { entityId, money } from "../../shared/domain";
import { InMemoryClientRepository, InMemorySettingsRepository } from "../../test/fixtures/inMemoryRepositories";

describe("client defaults", () => {
  it("creates a client with contractor defaults when overrides are omitted", async () => {
    const settingsRepository = new InMemorySettingsRepository();
    const clientRepository = new InMemoryClientRepository();
    const settings = new SettingsService(settingsRepository);
    const clients = new ClientService(clientRepository, settingsRepository);

    await settings.saveCurrent(
      toSettingsDraft({
        contractorDisplayName: "Nahue Dev",
        paymentInstructions: "Pay by transfer",
        paymentDueDays: 7,
        taxLabel: "VAT",
        taxRateBasisPoints: 2_100,
        numberingMode: "per_client",
        defaultCurrency: "EUR",
        defaultHourlyRateMinor: 15_000,
        defaultBillingMode: "informal_email",
      }),
    );

    const client = await clients.create(
      toCreateClientInput({
        id: "client:acme",
        name: " Acme Corp ",
      }),
    );

    expect(client).toMatchObject({
      id: entityId<"Client">("client:acme"),
      name: "Acme Corp",
      billingMode: "informal_email",
      defaultHourlyRate: money(15_000, "EUR"),
      active: true,
      defaultTaxSettings: {
        label: "VAT",
        rateBasisPoints: 2_100,
      },
      defaultPaymentSettings: {
        instructions: "Pay by transfer",
        paymentDueDays: 7,
      },
    });
  });

  it("uses changed settings for future clients without mutating existing clients", async () => {
    const settingsRepository = new InMemorySettingsRepository();
    const clientRepository = new InMemoryClientRepository();
    const settings = new SettingsService(settingsRepository);
    const clients = new ClientService(clientRepository, settingsRepository);

    await settings.saveCurrent(
      toSettingsDraft({
        contractorDisplayName: "Nahue Dev",
        paymentInstructions: "First instructions",
        paymentDueDays: 14,
        taxLabel: "VAT",
        taxRateBasisPoints: 1_000,
        numberingMode: "global",
        defaultCurrency: "USD",
        defaultHourlyRateMinor: 10_000,
        defaultBillingMode: "invoice",
      }),
    );
    const firstClient = await clients.create(
      toCreateClientInput({
        id: "client:first",
        name: "First Client",
      }),
    );

    await settings.saveCurrent(
      toSettingsDraft({
        contractorDisplayName: "Nahue Dev",
        paymentInstructions: "Second instructions",
        paymentDueDays: 3,
        taxLabel: "GST",
        taxRateBasisPoints: 500,
        numberingMode: "global",
        defaultCurrency: "ARS",
        defaultHourlyRateMinor: 25_000,
        defaultBillingMode: "informal_email",
      }),
    );
    const secondClient = await clients.create(
      toCreateClientInput({
        id: "client:second",
        name: "Second Client",
      }),
    );

    expect(firstClient.defaultHourlyRate).toEqual(money(10_000, "USD"));
    expect(firstClient.billingMode).toBe("invoice");
    expect(firstClient.defaultTaxSettings?.rateBasisPoints).toBe(1_000);
    expect(firstClient.defaultPaymentSettings?.paymentDueDays).toBe(14);

    expect(secondClient.defaultHourlyRate).toEqual(money(25_000, "ARS"));
    expect(secondClient.billingMode).toBe("informal_email");
    expect(secondClient.defaultTaxSettings).toEqual({
      label: "GST",
      rateBasisPoints: 500,
    });
    expect(secondClient.defaultPaymentSettings).toEqual({
      instructions: "Second instructions",
      paymentDueDays: 3,
    });

    await clients.setActive(secondClient.id, false);

    await expect(clients.listActive()).resolves.toEqual([firstClient]);
  });

  it("removes clients by archiving them instead of hard deleting historical billing facts", async () => {
    const settingsRepository = new InMemorySettingsRepository();
    const clientRepository = new InMemoryClientRepository();
    const settings = new SettingsService(settingsRepository);
    const clients = new ClientService(clientRepository, settingsRepository);

    await settings.saveCurrent(
      toSettingsDraft({
        contractorDisplayName: "Nahue Dev",
        paymentInstructions: "Keep billing history",
        paymentDueDays: 10,
        taxLabel: "VAT",
        taxRateBasisPoints: 2_100,
        numberingMode: "global",
        defaultCurrency: "EUR",
        defaultHourlyRateMinor: 12_000,
        defaultBillingMode: "invoice",
      }),
    );

    const client = await clients.create(
      toCreateClientInput({
        id: "client:archive-me",
        name: "Archive Me LLC",
      }),
    );

    const removedClient = await clients.remove(client.id);

    expect(removedClient).toMatchObject({
      id: client.id,
      active: false,
    });
    await expect(clientRepository.get(client.id)).resolves.toMatchObject({
      id: client.id,
      active: false,
    });
    await expect(clients.listActive()).resolves.toEqual([]);
  });
});

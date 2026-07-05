import { domainError } from "../../shared/domain";
import type { BillingMode, Client, ClientId, Money, PaymentSettings, ProfileSettings, TaxSettings } from "../../shared/domain";
import { getBillingDefaults } from "../settings";

export interface CreateClientInput {
  readonly id: ClientId;
  readonly name: string;
  readonly billingMode?: BillingMode;
  readonly defaultHourlyRate?: Money;
  readonly active?: boolean;
  readonly defaultTaxSettings?: TaxSettings;
  readonly defaultPaymentSettings?: PaymentSettings;
}

export interface UpdateClientInput {
  readonly name?: string;
  readonly billingMode?: BillingMode;
  readonly defaultHourlyRate?: Money;
  readonly active?: boolean;
  readonly defaultTaxSettings?: TaxSettings;
  readonly defaultPaymentSettings?: PaymentSettings;
}

export function createClientFromSettings(input: CreateClientInput, settings: ProfileSettings): Client {
  const defaults = getBillingDefaults(settings);
  const name = input.name.trim();

  if (name.length === 0) {
    throw domainError("invalid_value", "Client name is required.");
  }

  return {
    id: input.id,
    name,
    billingMode: input.billingMode ?? defaults.billingMode,
    defaultHourlyRate: input.defaultHourlyRate ?? defaults.hourlyRate,
    active: input.active ?? true,
    defaultTaxSettings: input.defaultTaxSettings ?? defaults.taxSettings,
    defaultPaymentSettings: input.defaultPaymentSettings ?? defaults.paymentSettings,
  } satisfies Client;
}

export function updateClient(client: Client, input: UpdateClientInput): Client {
  const name = input.name === undefined ? client.name : input.name.trim();

  if (name.length === 0) {
    throw domainError("invalid_value", "Client name is required.");
  }

  return {
    ...client,
    name,
    billingMode: input.billingMode ?? client.billingMode,
    defaultHourlyRate: input.defaultHourlyRate ?? client.defaultHourlyRate,
    active: input.active ?? client.active,
    ...(input.defaultTaxSettings ? { defaultTaxSettings: input.defaultTaxSettings } : {}),
    ...(input.defaultPaymentSettings ? { defaultPaymentSettings: input.defaultPaymentSettings } : {}),
  } satisfies Client;
}

export function archiveClient(client: Client): Client {
  return {
    ...client,
    active: false,
  } satisfies Client;
}

import { domainError, money } from "../../shared/domain";
import type { BillingDefaults, ContractorProfile, CurrencyCode, NumberingMode, PaymentSettings, ProfileSettings, TaxSettings } from "../../shared/domain";

export const currentSettingsId = "settings:current" as const;

export interface SettingsDraft {
  readonly contractorProfile: ContractorProfile;
  readonly paymentSettings: PaymentSettings;
  readonly taxSettings: TaxSettings;
  readonly numberingMode: NumberingMode;
  readonly defaults: BillingDefaults;
}

export function getContractorProfile(settings: ProfileSettings): ContractorProfile {
  return settings.contractorProfile ?? {
    displayName: settings.contractorName,
  } satisfies ContractorProfile;
}

export function getPaymentSettings(settings: ProfileSettings): PaymentSettings {
  return settings.paymentSettings ?? {
    instructions: "",
    paymentDueDays: 14,
  } satisfies PaymentSettings;
}

export function getTaxSettings(settings: ProfileSettings): TaxSettings {
  return settings.taxSettings ?? {
    label: "Tax",
    rateBasisPoints: 0,
  } satisfies TaxSettings;
}

export function getBillingDefaults(settings: ProfileSettings): BillingDefaults {
  return {
    currency: settings.defaultCurrency,
    hourlyRate: settings.defaultHourlyRate,
    billingMode: settings.defaultBillingMode ?? "invoice",
    taxSettings: getTaxSettings(settings),
    paymentSettings: getPaymentSettings(settings),
  } satisfies BillingDefaults;
}

export function createProfileSettings(input: SettingsDraft & Pick<ProfileSettings, "id">): ProfileSettings {
  assertNonBlank(input.contractorProfile.displayName, "Contractor display name is required.");
  assertPaymentSettings(input.paymentSettings);
  assertTaxSettings(input.taxSettings);

  return {
    id: input.id,
    contractorName: input.contractorProfile.displayName,
    defaultCurrency: input.defaults.currency,
    defaultHourlyRate: input.defaults.hourlyRate,
    defaultBillingMode: input.defaults.billingMode,
    numberingMode: input.numberingMode,
    contractorProfile: input.contractorProfile,
    paymentSettings: input.paymentSettings,
    taxSettings: input.taxSettings,
  } satisfies ProfileSettings;
}

export function createDefaultSettings(id: ProfileSettings["id"], currency: CurrencyCode = "USD"): ProfileSettings {
  const paymentSettings = {
    instructions: "",
    paymentDueDays: 14,
  } satisfies PaymentSettings;
  const taxSettings = {
    label: "Tax",
    rateBasisPoints: 0,
  } satisfies TaxSettings;

  return createProfileSettings({
    id,
    contractorProfile: {
      displayName: "Settlefy Contractor",
    },
    paymentSettings,
    taxSettings,
    numberingMode: "global",
    defaults: {
      currency,
      hourlyRate: money(10_000, currency),
      billingMode: "invoice",
      paymentSettings,
      taxSettings,
    },
  });
}

function assertNonBlank(value: string, message: string): void {
  if (value.trim().length === 0) {
    throw domainError("invalid_value", message);
  }
}

function assertPaymentSettings(settings: PaymentSettings): void {
  if (!Number.isInteger(settings.paymentDueDays) || settings.paymentDueDays < 0) {
    throw domainError("invalid_value", "Payment due days must be a non-negative integer.");
  }
}

function assertTaxSettings(settings: TaxSettings): void {
  if (settings.rateBasisPoints < 0 || settings.rateBasisPoints > 10_000) {
    throw domainError("invalid_value", "Tax rate must be between 0 and 100 percent.");
  }
}

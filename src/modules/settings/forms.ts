import { entityId, money } from "../../shared/domain";
import type { BillingMode, CurrencyCode, NumberingMode } from "../../shared/domain";
import { createProfileSettings } from "./domain";
import type { SettingsDraft } from "./domain";

export interface SettingsFormValues {
  readonly contractorDisplayName: string;
  readonly contractorEmail?: string;
  readonly businessName?: string;
  readonly paymentInstructions: string;
  readonly paymentDueDays: number;
  readonly taxLabel: string;
  readonly taxRateBasisPoints: number;
  readonly numberingMode: NumberingMode;
  readonly defaultCurrency: CurrencyCode;
  readonly defaultHourlyRateMinor: number;
  readonly defaultBillingMode: BillingMode;
}

export function toSettingsDraft(values: SettingsFormValues): SettingsDraft {
  const taxSettings = {
    label: values.taxLabel.trim() || "Tax",
    rateBasisPoints: values.taxRateBasisPoints,
  };
  const paymentSettings = {
    instructions: values.paymentInstructions.trim(),
    paymentDueDays: values.paymentDueDays,
  };

  const email = optionalTrim(values.contractorEmail);
  const businessName = optionalTrim(values.businessName);

  return {
    contractorProfile: {
      displayName: values.contractorDisplayName.trim(),
      ...(email ? { email } : {}),
      ...(businessName ? { businessName } : {}),
    },
    paymentSettings,
    taxSettings,
    numberingMode: values.numberingMode,
    defaults: {
      currency: values.defaultCurrency,
      hourlyRate: money(values.defaultHourlyRateMinor, values.defaultCurrency),
      billingMode: values.defaultBillingMode,
      taxSettings,
      paymentSettings,
    },
  } satisfies SettingsDraft;
}

export function toProfileSettings(values: SettingsFormValues) {
  return createProfileSettings({
    id: entityId<"Settings">("settings:current"),
    ...toSettingsDraft(values),
  });
}

function optionalTrim(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

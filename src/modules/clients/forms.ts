import { entityId, money } from "../../shared/domain";
import type { BillingMode, ClientId, CurrencyCode, PaymentSettings, TaxSettings } from "../../shared/domain";
import type { CreateClientInput, UpdateClientInput } from "./domain";

export interface ClientFormValues {
  readonly id: string;
  readonly name: string;
  readonly billingMode?: BillingMode;
  readonly defaultHourlyRateMinor?: number;
  readonly defaultCurrency?: CurrencyCode;
  readonly active?: boolean;
  readonly taxLabel?: string;
  readonly taxRateBasisPoints?: number;
  readonly paymentInstructions?: string;
  readonly paymentDueDays?: number;
}

export function toCreateClientInput(values: ClientFormValues): CreateClientInput {
  const defaultHourlyRate = values.defaultHourlyRateMinor === undefined || values.defaultCurrency === undefined ? undefined : money(values.defaultHourlyRateMinor, values.defaultCurrency);
  const defaultTaxSettings = toTaxSettings(values);
  const defaultPaymentSettings = toPaymentSettings(values);

  return {
    id: entityId<"Client">(values.id) satisfies ClientId,
    name: values.name,
    ...(values.billingMode ? { billingMode: values.billingMode } : {}),
    ...(defaultHourlyRate ? { defaultHourlyRate } : {}),
    ...(values.active === undefined ? {} : { active: values.active }),
    ...(defaultTaxSettings ? { defaultTaxSettings } : {}),
    ...(defaultPaymentSettings ? { defaultPaymentSettings } : {}),
  } satisfies CreateClientInput;
}

export function toUpdateClientInput(values: Omit<ClientFormValues, "id">): UpdateClientInput {
  const defaultHourlyRate = values.defaultHourlyRateMinor === undefined || values.defaultCurrency === undefined ? undefined : money(values.defaultHourlyRateMinor, values.defaultCurrency);
  const defaultTaxSettings = toTaxSettings(values);
  const defaultPaymentSettings = toPaymentSettings(values);

  return {
    name: values.name,
    ...(values.billingMode ? { billingMode: values.billingMode } : {}),
    ...(defaultHourlyRate ? { defaultHourlyRate } : {}),
    ...(values.active === undefined ? {} : { active: values.active }),
    ...(defaultTaxSettings ? { defaultTaxSettings } : {}),
    ...(defaultPaymentSettings ? { defaultPaymentSettings } : {}),
  } satisfies UpdateClientInput;
}

function toTaxSettings(values: Pick<ClientFormValues, "taxLabel" | "taxRateBasisPoints">): TaxSettings | undefined {
  if (values.taxLabel === undefined && values.taxRateBasisPoints === undefined) {
    return undefined;
  }

  return {
    label: values.taxLabel?.trim() || "Tax",
    rateBasisPoints: values.taxRateBasisPoints ?? 0,
  } satisfies TaxSettings;
}

function toPaymentSettings(values: Pick<ClientFormValues, "paymentInstructions" | "paymentDueDays">): PaymentSettings | undefined {
  if (values.paymentInstructions === undefined && values.paymentDueDays === undefined) {
    return undefined;
  }

  return {
    instructions: values.paymentInstructions?.trim() ?? "",
    paymentDueDays: values.paymentDueDays ?? 14,
  } satisfies PaymentSettings;
}

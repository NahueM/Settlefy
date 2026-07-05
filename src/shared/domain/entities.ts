import type { BillingPeriodId, ClientId, InvoiceId, SettingsId, WorkLogId } from "./ids";
import type { DateRange, IsoDate } from "./dateRange";
import type { InvoiceNumber } from "./invoiceNumber";
import type { Money } from "./money";
import type { BillingMode, BillingPeriodStatus, InvoiceStatus, NumberingMode, WorkLogStatus } from "./statuses";

export interface ContractorProfile {
  readonly displayName: string;
  readonly email?: string;
  readonly businessName?: string;
}

export interface PaymentSettings {
  readonly instructions: string;
  readonly paymentDueDays: number;
}

export interface TaxSettings {
  readonly label: string;
  readonly rateBasisPoints: number;
}

export interface BillingDefaults {
  readonly currency: Money["currency"];
  readonly hourlyRate: Money;
  readonly billingMode: BillingMode;
  readonly taxSettings: TaxSettings;
  readonly paymentSettings: PaymentSettings;
}

export interface ProfileSettings {
  readonly id: SettingsId;
  readonly contractorName: string;
  readonly defaultCurrency: Money["currency"];
  readonly defaultHourlyRate: Money;
  readonly numberingMode: NumberingMode;
  readonly contractorProfile?: ContractorProfile;
  readonly paymentSettings?: PaymentSettings;
  readonly taxSettings?: TaxSettings;
  readonly defaultBillingMode?: BillingMode;
}

export interface Client {
  readonly id: ClientId;
  readonly name: string;
  readonly billingMode: BillingMode;
  readonly defaultHourlyRate: Money;
  readonly active: boolean;
  readonly defaultTaxSettings?: TaxSettings;
  readonly defaultPaymentSettings?: PaymentSettings;
}

export interface WorkLog {
  readonly id: WorkLogId;
  readonly clientId: ClientId;
  readonly workDate: IsoDate;
  readonly task: string;
  readonly description?: string;
  readonly referenceUrl?: string;
  readonly hours: number;
  readonly billable: boolean;
  readonly status: WorkLogStatus;
  readonly hourlyRateSnapshot: Money;
  readonly billingPeriodId?: BillingPeriodId;
}

export interface BillingPeriod {
  readonly id: BillingPeriodId;
  readonly clientId: ClientId;
  readonly range: DateRange;
  readonly status: BillingPeriodStatus;
}

export interface InvoiceItem {
  readonly description: string;
  readonly quantityHours: number;
  readonly unitRate: Money;
  readonly total: Money;
}

export interface Invoice {
  readonly id: InvoiceId;
  readonly clientId: ClientId;
  readonly periodId: BillingPeriodId;
  readonly invoiceNumber: InvoiceNumber;
  readonly status: InvoiceStatus;
  readonly items: readonly InvoiceItem[];
  readonly subtotal: Money;
  readonly taxTotal: Money;
  readonly total: Money;
}

export interface SettlementEmailDraft {
  readonly clientId: ClientId;
  readonly periodId: BillingPeriodId;
  readonly subject: string;
  readonly body: string;
}

import { dateRange, entityId, isoDate } from "../../shared/domain";
import type { BillingPeriodId, BillingPeriodStatus, ClientId } from "../../shared/domain";
import type { CreateBillingPeriodInput, UpdateBillingPeriodInput } from "./domain";

export interface BillingPeriodFormValues {
  readonly id: string;
  readonly clientId: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly status?: BillingPeriodStatus;
}

export function toCreateBillingPeriodInput(values: BillingPeriodFormValues): CreateBillingPeriodInput {
  return {
    id: entityId<"BillingPeriod">(values.id) satisfies BillingPeriodId,
    clientId: entityId<"Client">(values.clientId) satisfies ClientId,
    range: dateRange(isoDate(values.startDate), isoDate(values.endDate)),
    ...(values.status ? { status: values.status } : {}),
  } satisfies CreateBillingPeriodInput;
}

export function toUpdateBillingPeriodInput(values: Partial<Omit<BillingPeriodFormValues, "id" | "clientId">>): UpdateBillingPeriodInput {
  const hasRange = values.startDate !== undefined && values.endDate !== undefined;

  return {
    ...(hasRange ? { range: dateRange(isoDate(values.startDate), isoDate(values.endDate)) } : {}),
    ...(values.status ? { status: values.status } : {}),
  } satisfies UpdateBillingPeriodInput;
}

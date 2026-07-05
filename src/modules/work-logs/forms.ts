import { entityId, isoDate } from "../../shared/domain";
import type { Client, WorkLogId, WorkLogStatus } from "../../shared/domain";
import type { CreateWorkLogInput, UpdateWorkLogInput } from "./domain";

export interface WorkLogFormValues {
  readonly id: string;
  readonly workDate: string;
  readonly task: string;
  readonly description?: string;
  readonly referenceUrl?: string;
  readonly hours: number;
  readonly billable?: boolean;
  readonly status?: WorkLogStatus;
}

export function toCreateWorkLogInput(values: WorkLogFormValues, client: Client): CreateWorkLogInput {
  return {
    id: entityId<"WorkLog">(values.id) satisfies WorkLogId,
    client,
    workDate: isoDate(values.workDate),
    task: values.task,
    ...(values.description === undefined ? {} : { description: values.description }),
    ...(values.referenceUrl === undefined ? {} : { referenceUrl: values.referenceUrl }),
    hours: values.hours,
    ...(values.billable === undefined ? {} : { billable: values.billable }),
    ...(values.status ? { status: values.status } : {}),
  } satisfies CreateWorkLogInput;
}

export function toUpdateWorkLogInput(values: Omit<Partial<WorkLogFormValues>, "id">): UpdateWorkLogInput {
  return {
    ...(values.workDate === undefined ? {} : { workDate: isoDate(values.workDate) }),
    ...(values.task === undefined ? {} : { task: values.task }),
    ...(values.description === undefined ? {} : { description: values.description }),
    ...(values.referenceUrl === undefined ? {} : { referenceUrl: values.referenceUrl }),
    ...(values.hours === undefined ? {} : { hours: values.hours }),
    ...(values.billable === undefined ? {} : { billable: values.billable }),
    ...(values.status ? { status: values.status } : {}),
  } satisfies UpdateWorkLogInput;
}

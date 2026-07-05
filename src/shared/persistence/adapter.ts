import type { PersistedSchemaMetadata } from "./schema";

export interface DatabaseAdapter {
  readonly name: string;
  open(): Promise<void>;
  close(): Promise<void>;
  getSchemaMetadata(): Promise<PersistedSchemaMetadata | null>;
  transact<TResult>(operation: () => Promise<TResult>): Promise<TResult>;
}

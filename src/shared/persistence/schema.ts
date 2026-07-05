export const currentSchemaVersion = 1 as const;

export type SchemaVersion = number;

export interface PersistedSchemaMetadata {
  readonly version: SchemaVersion;
  readonly migratedAt?: string;
}

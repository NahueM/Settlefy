import type { DatabaseAdapter, UnitOfWorkFactory } from "../../shared/persistence";

export interface RepositoryIntegrationFixture {
  readonly adapter: DatabaseAdapter;
  readonly unitOfWorkFactory: UnitOfWorkFactory;
  reset(): Promise<void>;
}

export function createRepositoryFixturePlan(): readonly string[] {
  return [
    "Open an isolated local database adapter per test file.",
    "Seed settings, clients, work logs, billing periods, and invoices through repositories only.",
    "Assert schema metadata before reading records.",
    "Reset storage between tests to keep invoice numbering deterministic.",
  ] as const;
}

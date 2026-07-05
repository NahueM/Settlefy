import { domainError } from "../../domain";
import { currentSchemaVersion, type PersistedSchemaMetadata } from "../schema";
import type { DatabaseAdapter } from "../adapter";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface LocalPersistenceEnvelope<TState> {
  readonly metadata: PersistedSchemaMetadata;
  readonly state: TState;
}

export class LocalStorageDatabaseAdapter<TState> implements DatabaseAdapter {
  readonly name: string;

  #state: TState | null = null;

  constructor(
    private readonly storage: StorageLike,
    private readonly key: string,
    private readonly createInitialState: () => TState,
    name = "settlefy-local-storage",
  ) {
    this.name = name;
  }

  async open(): Promise<void> {
    const storedEnvelope = this.readEnvelope();

    if (!storedEnvelope) {
      this.#state = this.createInitialState();
      this.writeEnvelope(this.#state);
      return;
    }

    if (storedEnvelope.metadata.version !== currentSchemaVersion) {
      throw domainError(
        "schema_incompatible",
        `Stored schema version ${storedEnvelope.metadata.version} is not compatible with current version ${currentSchemaVersion}.`,
      );
    }

    this.#state = storedEnvelope.state;
  }

  async close(): Promise<void> {
    if (this.#state) {
      this.writeEnvelope(this.#state);
    }
  }

  async getSchemaMetadata(): Promise<PersistedSchemaMetadata | null> {
    return this.readEnvelope()?.metadata ?? null;
  }

  async transact<TResult>(operation: () => Promise<TResult>): Promise<TResult> {
    const result = await operation();
    if (this.#state) {
      this.writeEnvelope(this.#state);
    }
    return result;
  }

  getState(): TState {
    if (!this.#state) {
      throw domainError("invalid_value", "Local storage adapter must be opened before accessing state.");
    }

    return this.#state;
  }

  reset(): void {
    this.#state = null;
    this.storage.removeItem(this.key);
  }

  private readEnvelope(): LocalPersistenceEnvelope<TState> | null {
    const raw = this.storage.getItem(this.key);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as LocalPersistenceEnvelope<TState>;
  }

  private writeEnvelope(state: TState): void {
    const envelope: LocalPersistenceEnvelope<TState> = {
      metadata: {
        version: currentSchemaVersion,
      },
      state,
    };

    this.storage.setItem(this.key, JSON.stringify(envelope));
  }
}

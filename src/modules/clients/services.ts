import { domainError } from "../../shared/domain";
import type { Client, ClientId, ClientRepository, SettingsRepository } from "../../shared";
import { archiveClient, createClientFromSettings, updateClient } from "./domain";
import type { CreateClientInput, UpdateClientInput } from "./domain";

export class ClientService {
  readonly #clients: ClientRepository;
  readonly #settings: SettingsRepository;

  constructor(clients: ClientRepository, settings: SettingsRepository) {
    this.#clients = clients;
    this.#settings = settings;
  }

  async create(input: CreateClientInput): Promise<Client> {
    const settings = await this.#settings.getCurrent();
    if (!settings) {
      throw domainError("not_found", "Current settings are required before creating clients.");
    }

    const client = createClientFromSettings(input, settings);
    await this.#clients.save(client);
    return client;
  }

  async update(id: ClientId, input: UpdateClientInput): Promise<Client> {
    const existing = await this.#clients.get(id);
    if (!existing) {
      throw domainError("not_found", "Client not found.");
    }

    const client = updateClient(existing, input);
    await this.#clients.save(client);
    return client;
  }

  async setActive(id: ClientId, active: boolean): Promise<Client> {
    return this.update(id, { active });
  }

  async archive(id: ClientId): Promise<Client> {
    const archived = await this.#clients.archive(id);
    if (archived) {
      return archived;
    }

    const existing = await this.#clients.get(id);
    if (!existing) {
      throw domainError("not_found", "Client not found.");
    }

    const client = archiveClient(existing);
    await this.#clients.save(client);
    return client;
  }

  async remove(id: ClientId): Promise<Client> {
    return this.archive(id);
  }

  async listActive(): Promise<readonly Client[]> {
    return this.#clients.listActive();
  }
}

import type { ProfileSettings, SettingsRepository } from "../../shared";
import { entityId } from "../../shared/domain";
import { createDefaultSettings, currentSettingsId } from "./domain";
import type { SettingsDraft } from "./domain";
import { createProfileSettings } from "./domain";

export class SettingsService {
  readonly #settings: SettingsRepository;

  constructor(settings: SettingsRepository) {
    this.#settings = settings;
  }

  async getOrCreateCurrent(): Promise<ProfileSettings> {
    const current = await this.#settings.getCurrent();
    if (current) {
      return current;
    }

    const defaults = createDefaultSettings(entityId<"Settings">(currentSettingsId));
    await this.#settings.save(defaults);
    return defaults;
  }

  async saveCurrent(draft: SettingsDraft): Promise<ProfileSettings> {
    const next = createProfileSettings({
      id: entityId<"Settings">(currentSettingsId),
      ...draft,
    });
    await this.#settings.save(next);
    return next;
  }
}

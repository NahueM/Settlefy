export type DomainErrorCode =
  | "invalid_value"
  | "not_found"
  | "period_locked"
  | "already_assigned"
  | "schema_incompatible"
  | "numbering_conflict";

export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

export function domainError(code: DomainErrorCode, message: string): DomainError {
  return new DomainError(code, message);
}

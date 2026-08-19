/**
 * Domain errors. Adapters translate platform failures into these; a platform
 * exception must never escape an adapter (ADR-0004).
 */

export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = new.target.name;
  }
}

/** The reference does not resolve to anything readable. */
export class FileNotFoundError extends DomainError {
  readonly code = 'FILE_NOT_FOUND';

  constructor(
    readonly referenceName: string,
    options?: { cause?: unknown },
  ) {
    super(`No document found at "${referenceName}".`, options);
  }
}

/** The platform refused access to the reference. */
export class PermissionDeniedError extends DomainError {
  readonly code = 'PERMISSION_DENIED';

  constructor(
    readonly referenceName: string,
    options?: { cause?: unknown },
  ) {
    super(`Access to "${referenceName}" was denied.`, options);
  }
}

/** The bytes are not valid UTF-8 text. */
export class UnsupportedEncodingError extends DomainError {
  readonly code = 'UNSUPPORTED_ENCODING';

  constructor(
    readonly referenceName: string,
    options?: { cause?: unknown },
  ) {
    super(`"${referenceName}" is not a UTF-8 text document.`, options);
  }
}

/** The current adapter cannot perform the requested operation. */
export class CapabilityUnavailableError extends DomainError {
  readonly code = 'CAPABILITY_UNAVAILABLE';

  constructor(
    readonly capability: string,
    options?: { cause?: unknown },
  ) {
    super(`This platform cannot ${capability}.`, options);
  }
}

/** Type guard used by the UI to decide whether an error is presentable. */
export function isDomainError(value: unknown): value is DomainError {
  return value instanceof DomainError;
}

// no HTTP here, BusinessErrorFilter picks the status code
export abstract class BusinessError extends Error {
  // stable identifier the front can rely on, unlike the message
  abstract readonly code: string;
}

export abstract class EntityNotFoundError extends BusinessError {}

export abstract class BusinessRuleError extends BusinessError {}

// the request was fine, but the data changed in the meantime
export abstract class ConflictError extends BusinessError {}

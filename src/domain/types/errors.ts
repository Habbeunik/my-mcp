export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ResourceNotFoundError extends DomainError {
  constructor(id: string) {
    super(`Resource with ID ${id} not found`);
    this.name = 'ResourceNotFoundError';
  }
}

export class CollectionNotFoundError extends DomainError {
  constructor(id: string) {
    super(`Collection with ID ${id} not found`);
    this.name = 'CollectionNotFoundError';
  }
}

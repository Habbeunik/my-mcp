import { ValidationError } from '../types/errors';

export class ResourceURI {
  private readonly _value: string;

  constructor(collection: string, slug: string) {
    if (!collection) {
      throw new ValidationError('Collection is required for ResourceURI');
    }
    if (!slug) {
      throw new ValidationError('Slug is required for ResourceURI');
    }
    
    // Sanitize slug: lowercase, replace spaces with dashes, remove special chars
    const sanitizedSlug = slug
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!sanitizedSlug) {
      throw new ValidationError('Invalid slug generated from name');
    }

    this._value = `resource://${collection}/${sanitizedSlug}`;
  }

  get value(): string {
    return this._value;
  }

  toString(): string {
    return this._value;
  }

  static fromString(uri: string): ResourceURI {
    const match = uri.match(/^resource:\/\/([^\/]+)\/(.+)$/);
    if (!match) {
      throw new ValidationError(`Invalid Resource URI format: ${uri}`);
    }
    return new ResourceURI(match[1], match[2]);
  }
}

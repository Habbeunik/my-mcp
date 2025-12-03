import { describe, it, expect } from 'vitest';
import { ResourceURI } from '../../../src/domain/value-objects/ResourceURI';
import { ValidationError } from '../../../src/domain/types/errors';

describe('ResourceURI Value Object', () => {
  it('should create a valid URI', () => {
    const uri = new ResourceURI('work', 'my document');
    expect(uri.value).toBe('resource://work/my-document');
  });

  it('should sanitize slug', () => {
    const uri = new ResourceURI('work', 'My Cool Document! 123');
    expect(uri.value).toBe('resource://work/my-cool-document-123');
  });

  it('should throw error if collection is missing', () => {
    expect(() => {
      new ResourceURI('', 'slug');
    }).toThrow(ValidationError);
  });

  it('should parse valid URI string', () => {
    const uri = ResourceURI.fromString('resource://work/doc-1');
    expect(uri.value).toBe('resource://work/doc-1');
  });

  it('should throw error for invalid URI string', () => {
    expect(() => {
      ResourceURI.fromString('http://google.com');
    }).toThrow(ValidationError);
  });
});

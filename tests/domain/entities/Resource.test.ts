import { describe, it, expect } from 'vitest';
import { Resource } from '../../../src/domain/entities/Resource';
import { ResourceURI } from '../../../src/domain/value-objects/ResourceURI';
import { ResourceContent } from '../../../src/domain/value-objects/ResourceContent';
import { ValidationError } from '../../../src/domain/types/errors';

describe('Resource Entity', () => {
  const validProps = {
    name: 'Test Resource',
    collectionId: 'col-123',
    type: 'text' as const,
    uri: new ResourceURI('work', 'test-resource'),
    content: new ResourceContent('Hello World', 'text/plain'),
    metadata: {},
  };

  it('should create a valid resource', () => {
    const resource = Resource.create(validProps);
    expect(resource.id).toBeDefined();
    expect(resource.name).toBe(validProps.name);
    expect(resource.createdAt).toBeDefined();
    expect(resource.updatedAt).toBeDefined();
  });

  it('should throw error if name is too short', () => {
    expect(() => {
      Resource.create({ ...validProps, name: 'ab' });
    }).toThrow(ValidationError);
  });

  it('should update resource properties', () => {
    const resource = Resource.create(validProps);
    const originalUpdatedAt = resource.updatedAt;

    // Wait a bit to ensure timestamp changes
    setTimeout(() => {
      resource.update({ name: 'Updated Name' });
      expect(resource.name).toBe('Updated Name');
      expect(resource.updatedAt).toBeGreaterThan(originalUpdatedAt);
    }, 10);
  });
});

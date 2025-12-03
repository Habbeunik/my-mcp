import { describe, it, expect } from 'vitest';
import { Collection } from '../../../src/domain/entities/Collection';
import { ValidationError } from '../../../src/domain/types/errors';

describe('Collection Entity', () => {
  const validProps = {
    name: 'Work',
    icon: '💼',
  };

  it('should create a valid collection', () => {
    const collection = Collection.create(validProps);
    expect(collection.id).toBeDefined();
    expect(collection.name).toBe(validProps.name);
    expect(collection.icon).toBe(validProps.icon);
  });

  it('should throw error if name is empty', () => {
    expect(() => {
      Collection.create({ ...validProps, name: '' });
    }).toThrow(ValidationError);
  });

  it('should update collection properties', () => {
    const collection = Collection.create(validProps);
    collection.update({ name: 'Personal', icon: '🏠' });
    expect(collection.name).toBe('Personal');
    expect(collection.icon).toBe('🏠');
  });
});

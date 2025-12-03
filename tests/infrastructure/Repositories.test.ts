import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SQLiteResourceRepository } from '../../src/infrastructure/persistence/sqlite/SQLiteResourceRepository';
import { SQLiteCollectionRepository } from '../../src/infrastructure/persistence/sqlite/SQLiteCollectionRepository';
import { Resource } from '../../src/domain/entities/Resource';
import { Collection } from '../../src/domain/entities/Collection';
import { ResourceURI } from '../../src/domain/value-objects/ResourceURI';
import { ResourceContent } from '../../src/domain/value-objects/ResourceContent';
import { DatabaseConnection } from '../../src/infrastructure/persistence/sqlite/DatabaseConnection';
import fs from 'fs';
import path from 'path';
import { app } from 'electron';

// Mock electron app.getPath
vi.mock('electron', () => ({
  app: {
    getPath: () => path.join(process.cwd(), 'test-data'),
  },
}));

describe('SQLite Repositories Integration', () => {
  let resourceRepo: SQLiteResourceRepository;
  let collectionRepo: SQLiteCollectionRepository;
  const testDbPath = path.join(process.cwd(), 'test-data');

  beforeEach(() => {
    // Clean up previous test runs
    if (fs.existsSync(testDbPath)) {
      fs.rmSync(testDbPath, { recursive: true, force: true });
    }
    
    // Initialize DB connection (will create DB)
    // We need to reset the singleton for tests, but it's private.
    // In a real app we might want a better way to inject DB for tests.
    // For now, we'll rely on file cleanup.
    // Actually, since it's a singleton, we need to be careful.
    // Let's just use the existing connection but clean tables.
    
    const db = DatabaseConnection.getInstance().getDB();
    db.prepare('DELETE FROM resources').run();
    db.prepare('DELETE FROM collections').run();
    
    resourceRepo = new SQLiteResourceRepository();
    collectionRepo = new SQLiteCollectionRepository();
  });

  it('should save and retrieve a collection', async () => {
    const collection = Collection.create({ name: 'Test Col', icon: 'T' });
    await collectionRepo.save(collection);

    const found = await collectionRepo.findById(collection.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe('Test Col');
  });

  it('should save and retrieve a resource', async () => {
    // Need a collection first
    const collection = Collection.create({ name: 'Work', icon: 'W' });
    await collectionRepo.save(collection);

    const resource = Resource.create({
      name: 'Test Doc',
      collectionId: collection.id,
      type: 'text',
      uri: new ResourceURI('work', 'test-doc'),
      content: new ResourceContent('Some content', 'text/plain'),
      metadata: {},
    });

    await resourceRepo.save(resource);

    const found = await resourceRepo.findById(resource.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe('Test Doc');
    expect(found?.content.text).toBe('Some content');
  });
});

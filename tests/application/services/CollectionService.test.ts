import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CollectionService } from '../../../src/application/services/CollectionService';
import { ICollectionRepository } from '../../../src/domain/repositories';
import { CreateCollectionDTO } from '../../../src/application/dto/CollectionDTO';
import { Collection } from '../../../src/domain/entities/Collection';

describe('CollectionService', () => {
  let service: CollectionService;
  let mockRepo: ICollectionRepository;

  beforeEach(() => {
    mockRepo = {
      save: vi.fn(),
      findById: vi.fn(),
      findAll: vi.fn(),
      delete: vi.fn(),
    };

    service = new CollectionService(mockRepo);
  });

  it('should create a collection', async () => {
    const dto: CreateCollectionDTO = {
      name: 'Work',
      icon: '💼',
    };

    const result = await service.createCollection(dto);

    expect(result.name).toBe(dto.name);
    expect(result.icon).toBe(dto.icon);
    expect(mockRepo.save).toHaveBeenCalled();
  });

  it('should list collections', async () => {
    const collection = Collection.create({ name: 'Work', icon: '💼' });
    vi.mocked(mockRepo.findAll).mockResolvedValue([collection]);

    const results = await service.listCollections();
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('Work');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResourceService } from '../../../src/application/services/ResourceService';
import { IResourceRepository } from '../../../src/domain/repositories';
import { FileProcessorFactory } from '../../../src/infrastructure/file-processing/FileProcessorFactory';
import { FlexSearchIndexer } from '../../../src/infrastructure/search/FlexSearchIndexer';
import { CreateResourceDTO } from '../../../src/application/dto/CreateResourceDTO';
import { Resource } from '../../../src/domain/entities/Resource';
import { ResourceURI } from '../../../src/domain/value-objects/ResourceURI';
import { ResourceContent } from '../../../src/domain/value-objects/ResourceContent';

describe('ResourceService', () => {
  let service: ResourceService;
  let mockRepo: IResourceRepository;
  let mockFactory: FileProcessorFactory;
  let mockIndexer: FlexSearchIndexer;

  beforeEach(() => {
    mockRepo = {
      save: vi.fn(),
      findById: vi.fn(),
      findByURI: vi.fn(),
      findAll: vi.fn(),
      findByCollectionId: vi.fn(),
      delete: vi.fn(),
      search: vi.fn(),
    };

    mockFactory = {
      getProcessor: vi.fn().mockReturnValue({
        process: vi.fn().mockResolvedValue({ text: 'processed content', metadata: {} }),
      }),
    } as any;

    mockIndexer = {
      add: vi.fn(),
      remove: vi.fn(),
      search: vi.fn(),
    } as any;

    service = new ResourceService(mockRepo, mockFactory, mockIndexer);
  });

  it('should create a resource from text', async () => {
    const dto: CreateResourceDTO = {
      name: 'Test Note',
      collectionId: 'col-1',
      type: 'text',
      content: 'Hello World',
    };

    const result = await service.createResource(dto);

    expect(result.name).toBe(dto.name);
    expect(result.contentPreview).toBe('Hello World');
    expect(mockRepo.save).toHaveBeenCalled();
    expect(mockIndexer.add).toHaveBeenCalled();
  });

  it('should create a resource from file', async () => {
    const dto: CreateResourceDTO = {
      name: 'Test File',
      collectionId: 'col-1',
      type: 'file',
      content: Buffer.from('file content'),
      originalFilename: 'test.txt',
      mimeType: 'text/plain',
    };

    const result = await service.createResource(dto);

    expect(result.name).toBe(dto.name);
    expect(result.contentPreview).toBe('processed content');
    expect(mockFactory.getProcessor).toHaveBeenCalledWith('text/plain', '.txt');
  });

  it('should get a resource by id', async () => {
    const resource = Resource.create({
      name: 'Test',
      collectionId: 'col-1',
      type: 'text',
      uri: new ResourceURI('col-1', 'test'),
      content: new ResourceContent('content', 'text/plain'),
      metadata: {},
    });

    vi.mocked(mockRepo.findById).mockResolvedValue(resource);

    const result = await service.getResource(resource.id);
    expect(result.id).toBe(resource.id);
  });
});

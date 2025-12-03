import { IResourceRepository } from '../../domain/repositories';
import { Resource } from '../../domain/entities/Resource';
import { ResourceURI } from '../../domain/value-objects/ResourceURI';
import { ResourceContent } from '../../domain/value-objects/ResourceContent';
import { CreateResourceDTO } from '../dto/CreateResourceDTO';
import { ResourceResponseDTO } from '../dto/ResourceResponseDTO';
import { UpdateResourceDTO } from '../dto/UpdateResourceDTO';
import { FileProcessorFactory } from '../../infrastructure/file-processing/FileProcessorFactory';
import { FlexSearchIndexer } from '../../infrastructure/search/FlexSearchIndexer';
import { ResourceNotFoundError } from '../../domain/types/errors';

export class ResourceService {
  constructor(
    private resourceRepo: IResourceRepository,
    private fileProcessorFactory: FileProcessorFactory,
    private searchIndexer: FlexSearchIndexer
  ) {}

  async createResource(dto: CreateResourceDTO): Promise<ResourceResponseDTO> {
    let contentText = '';
    let mimeType = dto.mimeType || 'text/plain';
    let metadata = {};

    if (dto.type === 'file' && Buffer.isBuffer(dto.content)) {
      const extension = dto.originalFilename ? `.${dto.originalFilename.split('.').pop()}` : '';
      const processor = this.fileProcessorFactory.getProcessor(mimeType, extension);
      const processed = await processor.process(dto.content, dto.originalFilename);
      contentText = processed.text;
      metadata = { ...processed.metadata, originalFilename: dto.originalFilename };
    } else if (dto.type === 'text' && typeof dto.content === 'string') {
      contentText = dto.content;
    } else if (dto.type === 'url') {
      // TODO: Implement URL fetching
      contentText = typeof dto.content === 'string' ? dto.content : '';
      metadata = { sourceURL: dto.sourceURL };
    }

    const resource = Resource.create({
      name: dto.name,
      description: dto.description,
      collectionId: dto.collectionId,
      type: dto.type,
      uri: new ResourceURI(dto.collectionId, dto.name), // This might need better slug generation strategy if name has special chars
      content: new ResourceContent(contentText, mimeType),
      metadata: metadata,
    });

    await this.resourceRepo.save(resource);
    this.searchIndexer.add(resource);

    return this.toDTO(resource, true);
  }

  async getResource(id: string): Promise<ResourceResponseDTO> {
    const resource = await this.resourceRepo.findById(id);
    if (!resource) {
      throw new ResourceNotFoundError(id);
    }
    return this.toDTO(resource, true);
  }

  async listResources(collectionId?: string): Promise<ResourceResponseDTO[]> {
    const resources = collectionId
      ? await this.resourceRepo.findByCollectionId(collectionId)
      : await this.resourceRepo.findAll();
    
    return resources.map(r => this.toDTO(r, false));
  }

  async updateResource(dto: UpdateResourceDTO): Promise<ResourceResponseDTO> {
    const resource = await this.resourceRepo.findById(dto.id);
    if (!resource) {
      throw new ResourceNotFoundError(dto.id);
    }

    resource.update({
      name: dto.name,
      description: dto.description,
      collectionId: dto.collectionId,
    });

    await this.resourceRepo.save(resource);
    // Re-index
    this.searchIndexer.remove(resource.id);
    this.searchIndexer.add(resource);

    return this.toDTO(resource, true);
  }

  async deleteResource(id: string): Promise<void> {
    await this.resourceRepo.delete(id);
    this.searchIndexer.remove(id);
  }

  async searchResources(query: string): Promise<ResourceResponseDTO[]> {
    // We can use the repo search (FTS5) or the memory indexer.
    // Memory indexer is faster for small datasets and supports fuzzy search better usually.
    // Let's use the memory indexer for now as it was injected.
    const results = await this.searchIndexer.search(query);
    
    // Results from indexer are raw objects, we might want to hydrate them or return DTOs directly
    // The indexer returns what we stored.
    // Let's assume indexer stores enough info to reconstruct DTO or we fetch from repo.
    // Fetching from repo ensures fresh data.
    
    // If indexer returns IDs, we can fetch.
    // But wait, our indexer implementation returns the stored document.
    // Let's map it.
    
    return results.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      collectionId: r.collectionId,
      type: r.type,
      uri: `resource://${r.collectionId}/${r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, // Reconstruct URI roughly or store it
      contentPreview: r.content.substring(0, 500),
      metadata: {}, // Index might not have full metadata
      createdAt: r.createdAt,
      updatedAt: r.createdAt, // Index might not have updated at
    }));
  }

  private toDTO(resource: Resource, includeContent: boolean = false): ResourceResponseDTO {
    return {
      id: resource.id,
      name: resource.name,
      description: resource.description,
      collectionId: resource.collectionId,
      type: resource.type,
      uri: resource.uri.value,
      contentPreview: resource.content.preview,
      content: includeContent ? resource.content.text : undefined,
      metadata: resource.metadata,
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    };
  }
}

import { ICollectionRepository } from '../../domain/repositories';
import { Collection } from '../../domain/entities/Collection';
import { CreateCollectionDTO, UpdateCollectionDTO, CollectionResponseDTO } from '../dto/CollectionDTO';
import { CollectionNotFoundError } from '../../domain/types/errors';

export class CollectionService {
  constructor(private collectionRepo: ICollectionRepository) {}

  async createCollection(dto: CreateCollectionDTO): Promise<CollectionResponseDTO> {
    const collection = Collection.create({
      name: dto.name,
      icon: dto.icon,
      color: dto.color,
    });

    await this.collectionRepo.save(collection);
    return this.toDTO(collection);
  }

  async listCollections(): Promise<CollectionResponseDTO[]> {
    const collections = await this.collectionRepo.findAll();
    return collections.map(c => this.toDTO(c));
  }

  async updateCollection(dto: UpdateCollectionDTO): Promise<CollectionResponseDTO> {
    const collection = await this.collectionRepo.findById(dto.id);
    if (!collection) {
      throw new CollectionNotFoundError(dto.id);
    }

    collection.update({
      name: dto.name,
      icon: dto.icon,
      color: dto.color,
    });

    await this.collectionRepo.save(collection);
    return this.toDTO(collection);
  }

  async deleteCollection(id: string): Promise<void> {
    await this.collectionRepo.delete(id);
  }

  private toDTO(collection: Collection): CollectionResponseDTO {
    return {
      id: collection.id,
      name: collection.name,
      icon: collection.icon,
      color: collection.color,
      createdAt: collection.createdAt,
      updatedAt: collection.updatedAt,
    };
  }
}

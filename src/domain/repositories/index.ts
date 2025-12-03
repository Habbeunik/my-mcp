import { Resource } from '../entities/Resource';
import { Collection } from '../entities/Collection';

export interface IResourceRepository {
  save(resource: Resource): Promise<void>;
  findById(id: string): Promise<Resource | null>;
  findByURI(uri: string): Promise<Resource | null>;
  findAll(): Promise<Resource[]>;
  findByCollectionId(collectionId: string): Promise<Resource[]>;
  delete(id: string): Promise<void>;
  search(query: string): Promise<Resource[]>;
}

export interface ICollectionRepository {
  save(collection: Collection): Promise<void>;
  findById(id: string): Promise<Collection | null>;
  findAll(): Promise<Collection[]>;
  delete(id: string): Promise<void>;
}

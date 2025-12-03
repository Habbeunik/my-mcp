import type { CreateResourceDTO } from '../../../application/dto/CreateResourceDTO';
import type { ResourceResponseDTO } from '../../../application/dto/ResourceResponseDTO';
import type { UpdateResourceDTO } from '../../../application/dto/UpdateResourceDTO';
import type { CreateCollectionDTO, UpdateCollectionDTO, CollectionResponseDTO } from '../../../application/dto/CollectionDTO';
import type { SearchResultDTO } from '../../../application/dto/SearchResultDTO';

export interface ElectronAPI {
  resources: {
    create: (dto: CreateResourceDTO) => Promise<ResourceResponseDTO>;
    list: (collectionId?: string) => Promise<ResourceResponseDTO[]>;
    get: (id: string) => Promise<ResourceResponseDTO>;
    update: (dto: UpdateResourceDTO) => Promise<ResourceResponseDTO>;
    delete: (id: string) => Promise<void>;
  };
  collections: {
    create: (dto: CreateCollectionDTO) => Promise<CollectionResponseDTO>;
    list: () => Promise<CollectionResponseDTO[]>;
    update: (dto: UpdateCollectionDTO) => Promise<CollectionResponseDTO>;
    delete: (id: string) => Promise<void>;
  };
  search: {
    query: (query: string) => Promise<SearchResultDTO[]>;
  };
  config: {
    getPort: () => Promise<number>;
    setPort: (port: number) => Promise<void>;
    getTheme: () => Promise<'light' | 'dark' | 'system'>;
    setTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  };
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}

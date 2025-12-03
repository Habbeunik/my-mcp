// Re-export DTOs for use in the renderer
// These types are shared between the main process and renderer
export type { CreateResourceDTO } from '../../../../../application/dto/CreateResourceDTO';
export type { ResourceResponseDTO } from '../../../../../application/dto/ResourceResponseDTO';
export type { UpdateResourceDTO } from '../../../../../application/dto/UpdateResourceDTO';
export type { CreateCollectionDTO, UpdateCollectionDTO, CollectionResponseDTO } from '../../../../../application/dto/CollectionDTO';
export type { SearchResultDTO } from '../../../../../application/dto/SearchResultDTO';

// Re-export domain types as needed
export type { ResourceMetadata } from '../../../../../domain/entities/Resource';


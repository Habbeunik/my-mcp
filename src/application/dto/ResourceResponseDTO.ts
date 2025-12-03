import { ResourceMetadata } from '../../domain/entities/Resource';

export interface ResourceResponseDTO {
  id: string;
  name: string;
  description?: string;
  collectionId: string;
  type: 'file' | 'text' | 'url';
  uri: string;
  contentPreview: string;
  content?: string; // Full content, optional
  metadata: ResourceMetadata;
  createdAt: number;
  updatedAt: number;
}

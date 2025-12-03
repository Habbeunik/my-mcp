export interface CreateCollectionDTO {
  name: string;
  icon: string;
  color?: string;
}

export interface UpdateCollectionDTO {
  id: string;
  name?: string;
  icon?: string;
  color?: string;
}

export interface CollectionResponseDTO {
  id: string;
  name: string;
  icon: string;
  color?: string;
  resourceCount?: number;
  createdAt: number;
  updatedAt: number;
}

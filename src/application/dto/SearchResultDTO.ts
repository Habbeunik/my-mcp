import { ResourceResponseDTO } from './ResourceResponseDTO';

export interface SearchResultDTO extends ResourceResponseDTO {
  matchContext?: string; // Snippet showing where the match occurred
  score?: number;
}

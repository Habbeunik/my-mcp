import { ResourceResponseDTO } from '../../../application/dto/ResourceResponseDTO';
import { MCPResource, MCPResourceContent } from '../types/MCPProtocol';

export class ResourceAdapter {
  static toMCPResource(dto: ResourceResponseDTO): MCPResource {
    return {
      uri: dto.uri,
      name: dto.name,
      description: dto.description,
      mimeType: 'text/plain', // Default for now, or infer from type
    };
  }

  static toMCPContent(dto: ResourceResponseDTO, fullContent: string): MCPResourceContent {
    return {
      uri: dto.uri,
      mimeType: 'text/plain',
      text: fullContent,
    };
  }
}

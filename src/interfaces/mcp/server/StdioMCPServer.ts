import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ResourceService } from '../../../application/services/ResourceService';

export class StdioMCPServer {
  private server: Server;

  constructor(private resourceService: ResourceService) {
    this.server = new Server(
      {
        name: 'mcp-resource-manager',
        version: '1.0.0',
      },
      {
        capabilities: {
          resources: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // List all resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      const resources = await this.resourceService.listResources();
      
      return {
        resources: resources.map(r => ({
          uri: r.uri,
          name: r.name,
          description: r.description,
          mimeType: 'text/plain',
        })),
      };
    });

    // Read a specific resource
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;
      
      // Find resource by URI
      const resources = await this.resourceService.listResources();
      const resource = resources.find(r => r.uri === uri);
      
      if (!resource) {
        throw new Error(`Resource not found: ${uri}`);
      }

      // Get full content
      const fullResource = await this.resourceService.getResource(resource.id);
      
      return {
        contents: [
          {
            uri: fullResource.uri,
            mimeType: 'text/plain',
            text: fullResource.content || fullResource.contentPreview,
          },
        ],
      };
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('MCP Server running on stdio');
  }
}

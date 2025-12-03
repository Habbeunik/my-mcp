import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { MCPServer } from '../../../../src/interfaces/mcp/server/MCPServer';
import { ResourceService } from '../../../../src/application/services/ResourceService';
import { ConfigurationService } from '../../../../src/application/services/ConfigurationService';
import { ResourceResponseDTO } from '../../../../src/application/dto/ResourceResponseDTO';

describe('MCP Server Endpoints', () => {
  let server: MCPServer;
  let mockResourceService: ResourceService;
  let mockConfigService: ConfigurationService;

  beforeEach(() => {
    mockResourceService = {
      listResources: vi.fn(),
      getResource: vi.fn(),
    } as any;

    mockConfigService = {
      getMCPServerPort: vi.fn().mockReturnValue(3001),
    } as any;

    server = new MCPServer(mockResourceService, mockConfigService);
  });

  it('GET /health should return 200', async () => {
    const res = await request(server.getApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /mcp-info should return server info', async () => {
    const res = await request(server.getApp()).get('/mcp-info');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('MCP Resource Manager');
    expect(res.body.capabilities.resources).toBe(true);
  });

  it('POST /resources/list should return resources', async () => {
    const mockResources: ResourceResponseDTO[] = [
      {
        id: '1',
        name: 'Test',
        collectionId: 'col-1',
        type: 'text',
        uri: 'resource://col-1/test',
        contentPreview: 'preview',
        metadata: {},
        createdAt: 0,
        updatedAt: 0,
      },
    ];

    vi.mocked(mockResourceService.listResources).mockResolvedValue(mockResources);

    const res = await request(server.getApp()).post('/resources/list');
    expect(res.status).toBe(200);
    expect(res.body.resources).toHaveLength(1);
    expect(res.body.resources[0].uri).toBe('resource://col-1/test');
  });

  it('POST /resources/read should return content', async () => {
    const mockResources: ResourceResponseDTO[] = [
      {
        id: '1',
        name: 'Test',
        collectionId: 'col-1',
        type: 'text',
        uri: 'resource://col-1/test',
        contentPreview: 'preview',
        content: 'Full Content',
        metadata: {},
        createdAt: 0,
        updatedAt: 0,
      },
    ];

    vi.mocked(mockResourceService.listResources).mockResolvedValue(mockResources);
    vi.mocked(mockResourceService.getResource).mockResolvedValue(mockResources[0]);

    const res = await request(server.getApp())
      .post('/resources/read')
      .send({ uri: 'resource://col-1/test' });

    expect(res.status).toBe(200);
    expect(res.body.contents).toHaveLength(1);
    expect(res.body.contents[0].text).toBe('Full Content');
  });

  it('POST /resources/read should return 404 for unknown URI', async () => {
    vi.mocked(mockResourceService.listResources).mockResolvedValue([]);

    const res = await request(server.getApp())
      .post('/resources/read')
      .send({ uri: 'resource://unknown/uri' });

    expect(res.status).toBe(404);
  });
});

import express, { Express } from 'express';
import { Server } from 'http';
import { ResourceService } from '../../../application/services/ResourceService';
import { ConfigurationService } from '../../../application/services/ConfigurationService';
import { createResourcesRouter } from './routes/resources';
import healthRouter from './routes/health';
import { errorHandler } from './middleware/errorHandler';

export class MCPServer {
  private app: Express;
  private server: Server | null = null;
  private port: number;

  constructor(
    private resourceService: ResourceService,
    private configService: ConfigurationService
  ) {
    this.app = express();
    this.port = this.configService.getMCPServerPort();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(express.json());
    // Add logging middleware if needed
  }

  private setupRoutes(): void {
    this.app.use(healthRouter);
    this.app.use(createResourcesRouter(this.resourceService));
    
    // MCP Info endpoint
    this.app.get('/mcp-info', (req, res) => {
      res.json({
        name: 'MCP Resource Manager',
        version: '1.0.0',
        capabilities: {
          resources: true,
          tools: false,
          prompts: false,
        },
      });
    });

    this.app.use(errorHandler);
  }

  public start(): Promise<void> {
    return new Promise((resolve) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`MCP Server running on port ${this.port}`);
        resolve();
      });
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.server) {
        resolve();
        return;
      }
      this.server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  public getApp(): Express {
    return this.app;
  }
}

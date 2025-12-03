import Database from 'better-sqlite3';
import { IResourceRepository } from '../../../domain/repositories';
import { Resource, ResourceProps } from '../../../domain/entities/Resource';
import { ResourceURI } from '../../../domain/value-objects/ResourceURI';
import { ResourceContent } from '../../../domain/value-objects/ResourceContent';
import { DatabaseConnection } from './DatabaseConnection';

export class SQLiteResourceRepository implements IResourceRepository {
  private db: Database;

  constructor() {
    this.db = DatabaseConnection.getInstance().getDB();
  }

  async save(resource: Resource): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO resources (
        id, name, description, collection_id, type, mime_type, uri, content, metadata, created_at, updated_at
      ) VALUES (
        @id, @name, @description, @collectionId, @type, @mimeType, @uri, @content, @metadata, @createdAt, @updatedAt
      )
      ON CONFLICT(id) DO UPDATE SET
        name = @name,
        description = @description,
        collection_id = @collectionId,
        updated_at = @updatedAt
    `);

    stmt.run({
      id: resource.id,
      name: resource.name,
      description: resource.description,
      collectionId: resource.collectionId,
      type: resource.type,
      mimeType: resource.content.mimeType,
      uri: resource.uri.value,
      content: resource.content.text,
      metadata: JSON.stringify(resource.metadata),
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    });

    // Update FTS index
    const ftsStmt = this.db.prepare(`
      INSERT INTO resources_fts (resource_id, name, description, content)
      VALUES (@id, @name, @description, @content)
    `);
    
    // Note: handling FTS updates properly usually requires deleting old entry or using triggers. 
    // For MVP we'll rely on triggers if we had them, or just simple insert for now.
    // A better approach for FTS update is DELETE + INSERT
    this.db.prepare('DELETE FROM resources_fts WHERE resource_id = ?').run(resource.id);
    ftsStmt.run({
      id: resource.id,
      name: resource.name,
      description: resource.description || '',
      content: resource.content.text
    });
  }

  async findById(id: string): Promise<Resource | null> {
    const row = this.db.prepare('SELECT * FROM resources WHERE id = ?').get(id) as any;
    if (!row) return null;
    return this.mapToEntity(row);
  }

  async findByURI(uri: string): Promise<Resource | null> {
    const row = this.db.prepare('SELECT * FROM resources WHERE uri = ?').get(uri) as any;
    if (!row) return null;
    return this.mapToEntity(row);
  }

  async findAll(): Promise<Resource[]> {
    const rows = this.db.prepare('SELECT * FROM resources ORDER BY created_at DESC').all() as any[];
    return rows.map(row => this.mapToEntity(row));
  }

  async findByCollectionId(collectionId: string): Promise<Resource[]> {
    const rows = this.db.prepare('SELECT * FROM resources WHERE collection_id = ? ORDER BY created_at DESC').all(collectionId) as any[];
    return rows.map(row => this.mapToEntity(row));
  }

  async delete(id: string): Promise<void> {
    this.db.transaction(() => {
      this.db.prepare('DELETE FROM resources WHERE id = ?').run(id);
      this.db.prepare('DELETE FROM resources_fts WHERE resource_id = ?').run(id);
    })();
  }

  async search(query: string): Promise<Resource[]> {
    const rows = this.db.prepare(`
      SELECT r.* FROM resources r
      JOIN resources_fts fts ON r.id = fts.resource_id
      WHERE fts MATCH ?
      ORDER BY rank
    `).all(query) as any[];
    return rows.map(row => this.mapToEntity(row));
  }

  private mapToEntity(row: any): Resource {
    const props: ResourceProps = {
      id: row.id,
      name: row.name,
      description: row.description,
      collectionId: row.collection_id,
      type: row.type as any,
      uri: ResourceURI.fromString(row.uri),
      content: new ResourceContent(row.content, row.mime_type),
      metadata: JSON.parse(row.metadata || '{}'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
    return Resource.reconstitute(props);
  }
}

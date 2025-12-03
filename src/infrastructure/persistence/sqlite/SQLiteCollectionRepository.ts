import Database from 'better-sqlite3';
import { ICollectionRepository } from '../../../domain/repositories';
import { Collection, CollectionProps } from '../../../domain/entities/Collection';
import { DatabaseConnection } from './DatabaseConnection';

export class SQLiteCollectionRepository implements ICollectionRepository {
  private db: Database;

  constructor() {
    this.db = DatabaseConnection.getInstance().getDB();
  }

  async save(collection: Collection): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO collections (id, name, icon, color, created_at, updated_at)
      VALUES (@id, @name, @icon, @color, @createdAt, @updatedAt)
      ON CONFLICT(id) DO UPDATE SET
        name = @name,
        icon = @icon,
        color = @color,
        updated_at = @updatedAt
    `);

    stmt.run({
      id: collection.id,
      name: collection.name,
      icon: collection.icon,
      color: collection.color,
      createdAt: collection.createdAt,
      updatedAt: collection.updatedAt,
    });
  }

  async findById(id: string): Promise<Collection | null> {
    const row = this.db.prepare('SELECT * FROM collections WHERE id = ?').get(id) as any;
    if (!row) return null;
    return this.mapToEntity(row);
  }

  async findAll(): Promise<Collection[]> {
    const rows = this.db.prepare('SELECT * FROM collections ORDER BY name ASC').all() as any[];
    return rows.map(row => this.mapToEntity(row));
  }

  async delete(id: string): Promise<void> {
    this.db.prepare('DELETE FROM collections WHERE id = ?').run(id);
  }

  private mapToEntity(row: any): Collection {
    const props: CollectionProps = {
      id: row.id,
      name: row.name,
      icon: row.icon,
      color: row.color,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
    return Collection.reconstitute(props);
  }
}

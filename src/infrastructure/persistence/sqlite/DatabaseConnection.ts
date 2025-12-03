import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private db: Database;

  private constructor() {
    console.log('[DatabaseConnection] Initializing...');
    
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'mcp-resources.db');
    
    console.log('[DatabaseConnection] User data path:', userDataPath);
    console.log('[DatabaseConnection] Database path:', dbPath);
    
    // Ensure directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      console.log('[DatabaseConnection] Creating directory:', dir);
      fs.mkdirSync(dir, { recursive: true });
    }

    const dbExists = fs.existsSync(dbPath);
    console.log('[DatabaseConnection] Database file exists:', dbExists);

    try {
      this.db = new Database(dbPath);
      console.log('[DatabaseConnection] Database opened successfully');
      
      this.db.pragma('journal_mode = WAL');
      console.log('[DatabaseConnection] WAL mode enabled');
      
      this.migrate();
      console.log('[DatabaseConnection] Migration completed');
    } catch (error) {
      console.error('[DatabaseConnection] CRITICAL: Failed to open database:', error);
      throw error;
    }
  }

  public static getInstance(): DatabaseConnection {
    console.log('[DatabaseConnection] getInstance called');
    if (!DatabaseConnection.instance) {
      console.log('[DatabaseConnection] Creating new instance...');
      DatabaseConnection.instance = new DatabaseConnection();
    } else {
      console.log('[DatabaseConnection] Returning existing instance');
    }
    return DatabaseConnection.instance;
  }

  public getDB(): Database {
    return this.db;
  }

  private migrate(): void {
    console.log('[DatabaseConnection] Starting migrations...');
    
    // Create migrations table if not exists
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        executed_at INTEGER NOT NULL
      )
    `);
    console.log('[DatabaseConnection] Migrations table ensured');

    const migrations = [
      {
        name: '001_initial_schema',
        up: (db: Database) => {
          // Collections
          db.exec(`
            CREATE TABLE collections (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              icon TEXT DEFAULT '📁',
              color TEXT,
              created_at INTEGER NOT NULL,
              updated_at INTEGER NOT NULL
            )
          `);

          // Resources
          db.exec(`
            CREATE TABLE resources (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              description TEXT,
              collection_id TEXT NOT NULL,
              type TEXT NOT NULL,
              mime_type TEXT NOT NULL,
              uri TEXT UNIQUE NOT NULL,
              content TEXT NOT NULL,
              metadata TEXT,
              created_at INTEGER NOT NULL,
              updated_at INTEGER NOT NULL,
              FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
            )
          `);

          // Settings
          db.exec(`
            CREATE TABLE settings (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              updated_at INTEGER NOT NULL
            )
          `);

          // FTS
          db.exec(`
            CREATE VIRTUAL TABLE resources_fts USING fts5(
              resource_id,
              name,
              description,
              content
            )
          `);

          // Indexes
          db.exec(`CREATE INDEX idx_resources_collection ON resources(collection_id)`);
          db.exec(`CREATE INDEX idx_resources_created ON resources(created_at DESC)`);
          db.exec(`CREATE INDEX idx_resources_type ON resources(type)`);

          // Default collections
          const now = Math.floor(Date.now() / 1000);
          const insert = db.prepare('INSERT INTO collections (id, name, icon, created_at, updated_at) VALUES (?, ?, ?, ?, ?)');
          insert.run('work', 'Work', '💼', now, now);
          insert.run('personal', 'Personal', '🏠', now, now);
          insert.run('research', 'Research', '🔬', now, now);
        }
      }
    ];

    const getExecuted = this.db.prepare('SELECT name FROM migrations').pluck();
    const executedNames = new Set(getExecuted.all() as string[]);
    console.log('[DatabaseConnection] Executed migrations:', Array.from(executedNames));

    for (const migration of migrations) {
      if (!executedNames.has(migration.name)) {
        console.log(`[DatabaseConnection] Running migration: ${migration.name}`);
        try {
          this.db.transaction(() => {
            migration.up(this.db);
            this.db.prepare('INSERT INTO migrations (name, executed_at) VALUES (?, ?)').run(migration.name, Date.now());
          })();
          console.log(`[DatabaseConnection] Migration ${migration.name} completed successfully`);
        } catch (error) {
          console.error(`[DatabaseConnection] Migration ${migration.name} FAILED:`, error);
          throw error;
        }
      } else {
        console.log(`[DatabaseConnection] Migration ${migration.name} already executed, skipping`);
      }
    }

    // Verify tables exist
    const tables = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    console.log('[DatabaseConnection] Tables in database:', tables);
  }
}

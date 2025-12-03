import Database from 'better-sqlite3';
import { DatabaseConnection } from '../../infrastructure/persistence/sqlite/DatabaseConnection';

export class ConfigurationService {
  private db: Database;

  constructor() {
    console.log('[ConfigurationService] Initializing...');
    try {
      this.db = DatabaseConnection.getInstance().getDB();
      console.log('[ConfigurationService] Database connection obtained successfully');
      
      // Verify settings table exists
      const tableCheck = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'").get();
      console.log('[ConfigurationService] Settings table exists:', !!tableCheck);
      
      // List all settings
      const allSettings = this.db.prepare('SELECT * FROM settings').all();
      console.log('[ConfigurationService] Current settings:', JSON.stringify(allSettings, null, 2));
    } catch (error) {
      console.error('[ConfigurationService] Failed to initialize:', error);
      throw error;
    }
  }

  get(key: string): string | null {
    console.log(`[ConfigurationService] GET key="${key}"`);
    try {
      const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as any;
      const value = row ? row.value : null;
      console.log(`[ConfigurationService] GET key="${key}" -> value="${value}"`);
      return value;
    } catch (error) {
      console.error(`[ConfigurationService] GET key="${key}" FAILED:`, error);
      throw error;
    }
  }

  set(key: string, value: string): void {
    console.log(`[ConfigurationService] SET key="${key}" value="${value}"`);
    try {
      const now = Date.now();
      const stmt = this.db.prepare(`
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = excluded.updated_at
      `);
      const result = stmt.run(key, value, now);
      console.log(`[ConfigurationService] SET key="${key}" result:`, result);
      
      // Verify the write
      const verify = this.db.prepare('SELECT * FROM settings WHERE key = ?').get(key);
      console.log(`[ConfigurationService] SET verify:`, verify);
    } catch (error) {
      console.error(`[ConfigurationService] SET key="${key}" value="${value}" FAILED:`, error);
      throw error;
    }
  }

  // Typed getters
  getMCPServerPort(): number {
    console.log('[ConfigurationService] getMCPServerPort called');
    const val = this.get('mcp_port');
    const port = val ? parseInt(val, 10) : 3001;
    console.log(`[ConfigurationService] getMCPServerPort returning: ${port}`);
    return port;
  }

  setMCPServerPort(port: number): void {
    console.log(`[ConfigurationService] setMCPServerPort called with: ${port}`);
    this.set('mcp_port', port.toString());
    console.log('[ConfigurationService] setMCPServerPort completed');
  }
  
  getTheme(): 'light' | 'dark' | 'system' {
    console.log('[ConfigurationService] getTheme called');
    const val = this.get('theme');
    const theme = (val as 'light' | 'dark' | 'system') || 'system';
    console.log(`[ConfigurationService] getTheme returning: ${theme}`);
    return theme;
  }
  
  setTheme(theme: 'light' | 'dark' | 'system'): void {
    console.log(`[ConfigurationService] setTheme called with: ${theme}`);
    this.set('theme', theme);
    console.log('[ConfigurationService] setTheme completed');
  }
}

import { ipcMain } from 'electron';
import { ResourceService } from '../../../../application/services/ResourceService';
import { CollectionService } from '../../../../application/services/CollectionService';
import { SearchService } from '../../../../application/services/SearchService';
import { ConfigurationService } from '../../../../application/services/ConfigurationService';

export const registerIPCHandlers = (
  resourceService: ResourceService,
  collectionService: CollectionService,
  searchService: SearchService,
  configService: ConfigurationService
) => {
  console.log('[IPC Handlers] Registering IPC handlers...');

  // Resources
  ipcMain.handle('resources:create', async (_, dto) => {
    console.log('[IPC] resources:create called with:', JSON.stringify(dto, null, 2));
    try {
      const result = await resourceService.createResource(dto);
      console.log('[IPC] resources:create result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('[IPC] resources:create ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('resources:list', async (_, collectionId) => {
    console.log('[IPC] resources:list called with collectionId:', collectionId);
    try {
      const result = await resourceService.listResources(collectionId);
      console.log('[IPC] resources:list result count:', result.length);
      return result;
    } catch (error) {
      console.error('[IPC] resources:list ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('resources:get', async (_, id) => {
    console.log('[IPC] resources:get called with id:', id);
    try {
      const result = await resourceService.getResource(id);
      console.log('[IPC] resources:get result:', result ? 'found' : 'not found');
      return result;
    } catch (error) {
      console.error('[IPC] resources:get ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('resources:update', async (_, dto) => {
    console.log('[IPC] resources:update called with:', JSON.stringify(dto, null, 2));
    try {
      const result = await resourceService.updateResource(dto);
      console.log('[IPC] resources:update result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('[IPC] resources:update ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('resources:delete', async (_, id) => {
    console.log('[IPC] resources:delete called with id:', id);
    try {
      await resourceService.deleteResource(id);
      console.log('[IPC] resources:delete completed');
    } catch (error) {
      console.error('[IPC] resources:delete ERROR:', error);
      throw error;
    }
  });

  // Collections
  ipcMain.handle('collections:create', async (_, dto) => {
    console.log('[IPC] collections:create called with:', JSON.stringify(dto, null, 2));
    try {
      const result = await collectionService.createCollection(dto);
      console.log('[IPC] collections:create result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('[IPC] collections:create ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('collections:list', async () => {
    console.log('[IPC] collections:list called');
    try {
      const result = await collectionService.listCollections();
      console.log('[IPC] collections:list result count:', result.length);
      return result;
    } catch (error) {
      console.error('[IPC] collections:list ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('collections:update', async (_, dto) => {
    console.log('[IPC] collections:update called with:', JSON.stringify(dto, null, 2));
    try {
      const result = await collectionService.updateCollection(dto);
      console.log('[IPC] collections:update result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('[IPC] collections:update ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('collections:delete', async (_, id) => {
    console.log('[IPC] collections:delete called with id:', id);
    try {
      await collectionService.deleteCollection(id);
      console.log('[IPC] collections:delete completed');
    } catch (error) {
      console.error('[IPC] collections:delete ERROR:', error);
      throw error;
    }
  });

  // Search
  ipcMain.handle('search:query', async (_, query) => {
    console.log('[IPC] search:query called with:', query);
    try {
      const result = await searchService.search(query);
      console.log('[IPC] search:query result count:', result.length);
      return result;
    } catch (error) {
      console.error('[IPC] search:query ERROR:', error);
      throw error;
    }
  });

  // Configuration
  ipcMain.handle('config:get-port', async () => {
    console.log('[IPC] config:get-port called');
    try {
      const result = configService.getMCPServerPort();
      console.log('[IPC] config:get-port result:', result);
      return result;
    } catch (error) {
      console.error('[IPC] config:get-port ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('config:set-port', async (_, port) => {
    console.log('[IPC] config:set-port called with:', port);
    try {
      configService.setMCPServerPort(port);
      console.log('[IPC] config:set-port completed');
    } catch (error) {
      console.error('[IPC] config:set-port ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('config:get-theme', async () => {
    console.log('[IPC] config:get-theme called');
    try {
      const result = configService.getTheme();
      console.log('[IPC] config:get-theme result:', result);
      return result;
    } catch (error) {
      console.error('[IPC] config:get-theme ERROR:', error);
      throw error;
    }
  });

  ipcMain.handle('config:set-theme', async (_, theme) => {
    console.log('[IPC] config:set-theme called with:', theme);
    try {
      configService.setTheme(theme);
      console.log('[IPC] config:set-theme completed');
    } catch (error) {
      console.error('[IPC] config:set-theme ERROR:', error);
      throw error;
    }
  });

  console.log('[IPC Handlers] All IPC handlers registered successfully');
};

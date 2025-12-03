import { contextBridge, ipcRenderer } from 'electron';

console.log('[Preload] Script starting...');

const api = {
  resources: {
    create: (dto: any) => {
      console.log('[Preload] resources.create called');
      return ipcRenderer.invoke('resources:create', dto);
    },
    list: (collectionId?: string) => {
      console.log('[Preload] resources.list called with:', collectionId);
      return ipcRenderer.invoke('resources:list', collectionId);
    },
    get: (id: string) => {
      console.log('[Preload] resources.get called with:', id);
      return ipcRenderer.invoke('resources:get', id);
    },
    update: (dto: any) => {
      console.log('[Preload] resources.update called');
      return ipcRenderer.invoke('resources:update', dto);
    },
    delete: (id: string) => {
      console.log('[Preload] resources.delete called with:', id);
      return ipcRenderer.invoke('resources:delete', id);
    },
  },
  collections: {
    create: (dto: any) => {
      console.log('[Preload] collections.create called');
      return ipcRenderer.invoke('collections:create', dto);
    },
    list: () => {
      console.log('[Preload] collections.list called');
      return ipcRenderer.invoke('collections:list');
    },
    update: (dto: any) => {
      console.log('[Preload] collections.update called');
      return ipcRenderer.invoke('collections:update', dto);
    },
    delete: (id: string) => {
      console.log('[Preload] collections.delete called with:', id);
      return ipcRenderer.invoke('collections:delete', id);
    },
  },
  search: {
    query: (query: string) => {
      console.log('[Preload] search.query called with:', query);
      return ipcRenderer.invoke('search:query', query);
    },
  },
  config: {
    getPort: () => {
      console.log('[Preload] config.getPort called');
      return ipcRenderer.invoke('config:get-port');
    },
    setPort: (port: number) => {
      console.log('[Preload] config.setPort called with:', port);
      return ipcRenderer.invoke('config:set-port', port);
    },
    getTheme: () => {
      console.log('[Preload] config.getTheme called');
      return ipcRenderer.invoke('config:get-theme');
    },
    setTheme: (theme: string) => {
      console.log('[Preload] config.setTheme called with:', theme);
      return ipcRenderer.invoke('config:set-theme', theme);
    },
  },
};

console.log('[Preload] Exposing API to main world...');
contextBridge.exposeInMainWorld('api', api);
console.log('[Preload] API exposed successfully');

import { create } from "zustand";
import type {
  CollectionResponseDTO,
  ResourceResponseDTO,
  SearchResultDTO,
} from "../../types";

interface AppState {
  // Collections
  collections: CollectionResponseDTO[];
  selectedCollectionId: string | null;
  collectionsLoading: boolean;

  // Resources
  resources: ResourceResponseDTO[];
  selectedResource: ResourceResponseDTO | null;
  resourcesLoading: boolean;

  // Search
  searchQuery: string;
  searchResults: SearchResultDTO[];
  isSearching: boolean;

  // UI State
  sidebarCollapsed: boolean;
  theme: "light" | "dark" | "system";

  // MCP Server
  mcpPort: number;
  mcpServerStatus: "running" | "stopped" | "error";

  // Actions
  setCollections: (collections: CollectionResponseDTO[]) => void;
  addCollection: (collection: CollectionResponseDTO) => void;
  updateCollection: (collection: CollectionResponseDTO) => void;
  removeCollection: (id: string) => void;
  setSelectedCollectionId: (id: string | null) => void;
  setCollectionsLoading: (loading: boolean) => void;

  setResources: (resources: ResourceResponseDTO[]) => void;
  addResource: (resource: ResourceResponseDTO) => void;
  updateResource: (resource: ResourceResponseDTO) => void;
  removeResource: (id: string) => void;
  setSelectedResource: (resource: ResourceResponseDTO | null) => void;
  setResourcesLoading: (loading: boolean) => void;

  setSearchQuery: (query: string) => void;
  setSearchResults: (results: SearchResultDTO[]) => void;
  setIsSearching: (searching: boolean) => void;

  toggleSidebar: () => void;
  setTheme: (theme: "light" | "dark" | "system") => void;

  setMcpPort: (port: number) => void;
  setMcpServerStatus: (status: "running" | "stopped" | "error") => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial State
  collections: [],
  selectedCollectionId: null,
  collectionsLoading: false,

  resources: [],
  selectedResource: null,
  resourcesLoading: false,

  searchQuery: "",
  searchResults: [],
  isSearching: false,

  sidebarCollapsed: false,
  theme: "system",

  mcpPort: 3001,
  mcpServerStatus: "stopped",

  // Collection Actions
  setCollections: (collections) => set({ collections }),
  addCollection: (collection) =>
    set((state) => ({ collections: [...state.collections, collection] })),
  updateCollection: (collection) =>
    set((state) => ({
      collections: state.collections.map((c) =>
        c.id === collection.id ? collection : c
      ),
    })),
  removeCollection: (id) =>
    set((state) => ({
      collections: state.collections.filter((c) => c.id !== id),
      selectedCollectionId:
        state.selectedCollectionId === id ? null : state.selectedCollectionId,
    })),
  setSelectedCollectionId: (id) => set({ selectedCollectionId: id }),
  setCollectionsLoading: (loading) => set({ collectionsLoading: loading }),

  // Resource Actions
  setResources: (resources) => set({ resources }),
  addResource: (resource) =>
    set((state) => ({ resources: [resource, ...state.resources] })),
  updateResource: (resource) =>
    set((state) => ({
      resources: state.resources.map((r) =>
        r.id === resource.id ? resource : r
      ),
    })),
  removeResource: (id) =>
    set((state) => ({
      resources: state.resources.filter((r) => r.id !== id),
      selectedResource:
        state.selectedResource?.id === id ? null : state.selectedResource,
    })),
  setSelectedResource: (resource) => set({ selectedResource: resource }),
  setResourcesLoading: (loading) => set({ resourcesLoading: loading }),

  // Search Actions
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  setIsSearching: (searching) => set({ isSearching: searching }),

  // UI Actions
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setTheme: (theme) => set({ theme }),

  // MCP Actions
  setMcpPort: (port) => set({ mcpPort: port }),
  setMcpServerStatus: (status) => set({ mcpServerStatus: status }),
}));

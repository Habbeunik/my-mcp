import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAppStore } from "../src/shared/store/app-store";
import { useCollections } from "../src/modules/collections/hooks/useCollections";
import {
  Settings,
  Search,
  Plus,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  Circle,
} from "lucide-react";
import { cn } from "../src/shared/utils/cn";
import { CreateCollectionDialog } from "../src/modules/collections/components/CreateCollectionDialog";

function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mcpServerStatus, setMcpServerStatus, selectedCollectionId, setSelectedCollectionId } = useAppStore();
  const { collections, collectionsLoading, createCollection, deleteCollection } = useCollections();
  
  const [collectionsExpanded, setCollectionsExpanded] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number } | null>(null);

  useEffect(() => {
    setMcpServerStatus("running");
  }, [setMcpServerStatus]);

  const isSettingsPage = location.pathname === "/settings";

  const handleCollectionClick = (id: string | null) => {
    setSelectedCollectionId(id);
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setContextMenu({ id, x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const selectedCollection = collections.find(c => c.id === selectedCollectionId);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex flex-col bg-sidebar border-r border-border">
        {/* Sidebar Header - Drag Region */}
        <div className="h-12 flex items-center px-4 drag-region traffic-light-padding border-b border-border/50">
          <div className="flex items-center gap-2 no-drag">
            {/* Server Status */}
            <div
              className={cn(
                "w-2 h-2 rounded-full",
                mcpServerStatus === "running" && "bg-emerald-500 animate-pulse-subtle",
                mcpServerStatus === "stopped" && "bg-zinc-400",
                mcpServerStatus === "error" && "bg-red-500"
              )}
              title={`MCP Server: ${mcpServerStatus}`}
            />
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2">
          <button
            onClick={() => document.getElementById("global-search")?.focus()}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground bg-muted/50 rounded-md hover:bg-muted transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
            <kbd className="ml-auto text-[10px] font-medium opacity-50">⌘K</kbd>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-1 scrollbar-hidden">
          {/* All Resources */}
          <button
            onClick={() => handleCollectionClick(null)}
            className={cn(
              "source-list-item w-full",
              selectedCollectionId === null && !isSettingsPage && "active"
            )}
          >
            <FolderOpen className="w-4 h-4 text-muted-foreground" />
            <span>All Resources</span>
            <span className="ml-auto text-xs text-muted-foreground tabular-nums">
              {collections.reduce((acc, c) => acc + (c.resourceCount || 0), 0)}
            </span>
          </button>

          {/* Collections Section */}
          <div className="mt-4">
            <button
              onClick={() => setCollectionsExpanded(!collectionsExpanded)}
              className="section-header w-full flex items-center justify-between group"
            >
              <span>Collections</span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setCreateDialogOpen(true);
                  }}
                  className="p-0.5 hover:bg-muted rounded"
                >
                  <Plus className="w-3 h-3" />
                </button>
                {collectionsExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </div>
            </button>

            {collectionsExpanded && (
              <div className="mt-1 space-y-0.5">
                {collectionsLoading ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    Loading...
                  </div>
                ) : collections.length === 0 ? (
                  <button
                    onClick={() => setCreateDialogOpen(true)}
                    className="source-list-item w-full text-muted-foreground"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Collection</span>
                  </button>
                ) : (
                  collections.map((collection) => (
                    <button
                      key={collection.id}
                      onClick={() => handleCollectionClick(collection.id)}
                      onContextMenu={(e) => handleContextMenu(e, collection.id)}
                      className={cn(
                        "source-list-item w-full group",
                        selectedCollectionId === collection.id && !isSettingsPage && "active"
                      )}
                    >
                      <span className="text-base">{collection.icon}</span>
                      <span className="flex-1 text-left truncate">{collection.name}</span>
                      <span className="text-xs text-muted-foreground tabular-nums opacity-60">
                        {collection.resourceCount || 0}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-2 border-t border-border/50">
          <button
            onClick={() => navigate(isSettingsPage ? "/" : "/settings")}
            className={cn(
              "source-list-item w-full",
              isSettingsPage && "active"
            )}
          >
            <Settings className="w-4 h-4 text-muted-foreground" />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-background">
        {/* Title Bar */}
        <header className="h-12 flex items-center justify-between px-4 border-b border-border drag-region">
          <div className="flex items-center gap-3 no-drag">
            <h1 className="text-sm font-semibold">
              {isSettingsPage
                ? "Settings"
                : selectedCollection
                ? selectedCollection.name
                : "All Resources"}
            </h1>
            {selectedCollection && (
              <span className="text-xs text-muted-foreground">
                {selectedCollection.resourceCount || 0} items
              </span>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 min-w-[160px] rounded-lg border border-border bg-popover shadow-elevation-3 py-1 animate-in scale-in"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={() => {
              // Edit functionality
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Rename
          </button>
          <div className="h-px bg-border my-1" />
          <button
            onClick={() => {
              deleteCollection(contextMenu.id);
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}

      {/* Create Collection Dialog */}
      <CreateCollectionDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={async (data) => {
          await createCollection(data);
        }}
      />
    </div>
  );
}

export default MainLayout;

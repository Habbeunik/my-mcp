import { useState } from "react";
import { useCollections } from "../hooks/useCollections";
import { CreateCollectionDialog } from "./CreateCollectionDialog";
import { Button } from "../../../shared/components/ui/button";
import { ScrollArea } from "../../../shared/components/ui/scroll-area";
import { Skeleton } from "../../../shared/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../../shared/components/ui/dialog";
import { Plus, ChevronRight } from "lucide-react";
import type { CollectionResponseDTO } from "../../../types";
import { cn } from "../../../shared/utils/cn";

interface CollectionSidebarProps {
  onAllResourcesClick: () => void;
  showAllResources: boolean;
}

export function CollectionSidebar({
  onAllResourcesClick,
  showAllResources,
}: CollectionSidebarProps) {
  const {
    collections,
    selectedCollectionId,
    collectionsLoading,
    createCollection,
    updateCollection,
    deleteCollection,
    selectCollection,
  } = useCollections();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<CollectionResponseDTO | null>(null);
  const [deletingCollection, setDeletingCollection] =
    useState<CollectionResponseDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    collection: CollectionResponseDTO;
    x: number;
    y: number;
  } | null>(null);

  const handleCreate = async (data: { name: string; icon: string }) => {
    await createCollection(data);
  };

  const handleEdit = async (data: { name: string; icon: string }) => {
    if (!editingCollection) return;
    await updateCollection({
      id: editingCollection.id,
      ...data,
    });
    setEditingCollection(null);
  };

  const handleDelete = async () => {
    if (!deletingCollection) return;
    setIsDeleting(true);
    try {
      await deleteCollection(deletingCollection.id);
      setDeletingCollection(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleContextMenu = (
    e: React.MouseEvent,
    collection: CollectionResponseDTO
  ) => {
    e.preventDefault();
    setContextMenu({ collection, x: e.clientX, y: e.clientY });
  };

  // Close context menu on click outside
  const handleCloseContextMenu = () => setContextMenu(null);

  return (
    <>
      <aside className="w-56 bg-sidebar flex flex-col h-full select-none">
        {/* App Title - macOS style */}
        <div className="h-12 flex items-center px-4 drag-region">
          <span className="text-sm font-semibold text-foreground/80">
            MCP Resources
          </span>
        </div>

        {/* Library Section */}
        <div className="px-2 py-1">
          <button
            onClick={() => {
              selectCollection(null);
              onAllResourcesClick();
            }}
            className={cn(
              "flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm transition-colors",
              showAllResources && !selectedCollectionId
                ? "bg-accent text-accent-foreground"
                : "text-foreground/70 hover:bg-accent/50"
            )}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
              />
            </svg>
            <span>All Resources</span>
          </button>
        </div>

        {/* Collections Section */}
        <div className="flex-1 flex flex-col min-h-0 mt-2">
          <div className="flex items-center justify-between px-4 py-2">
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
              Collections
            </span>
            <button
              onClick={() => setCreateDialogOpen(true)}
              className="p-0.5 rounded hover:bg-accent/50 text-muted-foreground hover:text-foreground transition-colors"
              title="New Collection"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <ScrollArea className="flex-1">
            <div className="px-2 pb-4">
              {collectionsLoading ? (
                <div className="space-y-1">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-7 rounded-md" />
                  ))}
                </div>
              ) : collections.length === 0 ? (
                <button
                  onClick={() => setCreateDialogOpen(true)}
                  className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Collection</span>
                </button>
              ) : (
                <div className="space-y-0.5">
                  {collections.map((collection) => (
                    <button
                      key={collection.id}
                      onClick={() => selectCollection(collection.id)}
                      onContextMenu={(e) => handleContextMenu(e, collection)}
                      className={cn(
                        "group flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm transition-colors",
                        selectedCollectionId === collection.id
                          ? "bg-accent text-accent-foreground"
                          : "text-foreground/70 hover:bg-accent/50"
                      )}
                    >
                      <span className="text-base leading-none">
                        {collection.icon}
                      </span>
                      <span className="flex-1 truncate text-left">
                        {collection.name}
                      </span>
                      {collection.resourceCount !== undefined &&
                        collection.resourceCount > 0 && (
                          <span className="text-[11px] text-muted-foreground tabular-nums">
                            {collection.resourceCount}
                          </span>
                        )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Footer with New Collection button */}
        <div className="p-2 border-t border-border">
          <button
            onClick={() => setCreateDialogOpen(true)}
            className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Collection</span>
          </button>
        </div>
      </aside>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div
            className="fixed inset-0 z-50"
            onClick={handleCloseContextMenu}
          />
          <div
            className="fixed z-50 min-w-[160px] rounded-lg border border-border bg-popover p-1 shadow-lg"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => {
                setEditingCollection(contextMenu.collection);
                handleCloseContextMenu();
              }}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-md hover:bg-accent transition-colors"
            >
              Rename
            </button>
            <button
              onClick={() => {
                setDeletingCollection(contextMenu.collection);
                handleCloseContextMenu();
              }}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-md hover:bg-destructive/10 text-destructive transition-colors"
            >
              Delete
            </button>
          </div>
        </>
      )}

      {/* Create Dialog */}
      <CreateCollectionDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreate}
        mode="create"
      />

      {/* Edit Dialog */}
      {editingCollection && (
        <CreateCollectionDialog
          open={!!editingCollection}
          onOpenChange={() => setEditingCollection(null)}
          onSubmit={handleEdit}
          initialData={{
            name: editingCollection.name,
            icon: editingCollection.icon,
          }}
          mode="edit"
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deletingCollection}
        onOpenChange={() => setDeletingCollection(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Collection</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingCollection?.name}"? All
              resources in this collection will also be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingCollection(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

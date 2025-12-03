import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useResources } from "../hooks/useResources";
import { useCollections } from "../../collections/hooks/useCollections";
import {
  CreateResourceDialog,
  ResourceDetailDialog,
  EditResourceDialog,
  DeleteResourceDialog,
} from "../components";
import type { ResourceResponseDTO } from "../../../types";
import {
  Plus,
  Search,
  FileText,
  Type,
  Link2,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
} from "lucide-react";
import { cn } from "../../../shared/utils/cn";

interface ResourcesPageProps {
  collectionId?: string | null;
}

type ResourceType = "file" | "text" | "url";

const typeLabels: Record<ResourceType, string> = {
  file: "File",
  text: "Note",
  url: "URL",
};

export function ResourcesPage({ collectionId }: ResourcesPageProps) {
  const { resources, resourcesLoading, getResource } = useResources();
  const { selectedCollection } = useCollections();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewingResource, setViewingResource] =
    useState<ResourceResponseDTO | null>(null);
  const [editingResource, setEditingResource] =
    useState<ResourceResponseDTO | null>(null);
  const [deletingResource, setDeletingResource] =
    useState<ResourceResponseDTO | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter resources
  const filteredResources = resources.filter((r) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(query) ||
      r.description?.toLowerCase().includes(query) ||
      r.contentPreview.toLowerCase().includes(query)
    );
  });

  const handleViewResource = async (resource: ResourceResponseDTO) => {
    const fullResource = await getResource(resource.id);
    setViewingResource(fullResource);
  };

  const handleCopyUri = async (resource: ResourceResponseDTO) => {
    await navigator.clipboard.writeText(resource.uri);
    setCopiedId(resource.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
      if (e.key === "Escape" && searchFocused) {
        setSearchQuery("");
        (document.activeElement as HTMLElement)?.blur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchFocused]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            id="global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search..."
            className="w-full h-7 pl-8 pr-7 text-sm bg-muted/50 border-0 rounded-md focus:bg-background focus:ring-2 focus:ring-ring/20 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Add Button */}
        <button
          onClick={() => setCreateDialogOpen(true)}
          className="flex items-center gap-1.5 h-7 px-3 text-xs font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 active:scale-[0.98] transition-all ml-3"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {resourcesLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            {searchQuery ? (
              <>
                <Search className="w-8 h-8 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No resources match "{searchQuery}"
                </p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                  <FileText className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="text-sm font-medium mb-1">No resources</h3>
                <p className="text-xs text-muted-foreground mb-4 max-w-[240px]">
                  Add files, notes, or URLs to make them available to AI
                  assistants.
                </p>
                <button
                  onClick={() => setCreateDialogOpen(true)}
                  className="flex items-center gap-1.5 h-8 px-3 text-xs font-medium text-primary-foreground bg-primary rounded-md hover:bg-primary/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Resource
                </button>
              </>
            )}
          </div>
        ) : (
          /* Table View */
          <table className="w-full">
            <thead className="sticky top-0 bg-muted/50 backdrop-blur-sm text-xs text-muted-foreground">
              <tr>
                <th className="font-medium text-left px-4 py-2">Name</th>
                <th className="font-medium text-left px-3 py-2 w-16">Type</th>
                <th className="font-medium text-right px-3 py-2 w-20">
                  Modified
                </th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredResources.map((resource) => (
                <ResourceRow
                  key={resource.id}
                  resource={resource}
                  copiedId={copiedId}
                  formatDate={formatDate}
                  onView={() => handleViewResource(resource)}
                  onEdit={() => setEditingResource(resource)}
                  onDelete={() => setDeletingResource(resource)}
                  onCopy={() => handleCopyUri(resource)}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialogs */}
      <CreateResourceDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
      <ResourceDetailDialog
        resource={viewingResource}
        open={!!viewingResource}
        onOpenChange={(open) => !open && setViewingResource(null)}
      />
      <EditResourceDialog
        resource={editingResource}
        open={!!editingResource}
        onOpenChange={(open) => !open && setEditingResource(null)}
      />
      <DeleteResourceDialog
        resource={deletingResource}
        open={!!deletingResource}
        onOpenChange={(open) => !open && setDeletingResource(null)}
      />
    </div>
  );
}

// Resource Row Component
function ResourceRow({
  resource,
  copiedId,
  formatDate,
  onView,
  onEdit,
  onDelete,
  onCopy,
}: {
  resource: ResourceResponseDTO;
  copiedId: string | null;
  formatDate: (ts: number) => string;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPosition({ x: rect.right - 140, y: rect.bottom + 4 });
    }
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = () => setMenuOpen(false);
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <tr
      onClick={onView}
      className="group cursor-pointer hover:bg-muted/30 transition-colors"
    >
      <td className="px-4 py-2.5">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium truncate">{resource.name}</span>
          {resource.description && (
            <span className="text-xs text-muted-foreground truncate">
              {resource.description}
            </span>
          )}
        </div>
      </td>
      <td className="px-3 py-2.5">
        <span
          className={cn(
            "inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded",
            resource.type === "file" && "bg-blue-500/10 text-blue-600",
            resource.type === "text" && "bg-emerald-500/10 text-emerald-600",
            resource.type === "url" && "bg-amber-500/10 text-amber-600"
          )}
        >
          {typeLabels[resource.type]}
        </span>
      </td>
      <td className="px-3 py-2.5 text-right">
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatDate(resource.updatedAt)}
        </span>
      </td>
      <td className="px-2 py-2.5">
        <button
          ref={buttonRef}
          onClick={handleMenuClick}
          className={cn(
            "p-1 rounded-md transition-all",
            menuOpen
              ? "bg-muted"
              : "opacity-0 group-hover:opacity-100 hover:bg-muted"
          )}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {/* Portal the dropdown menu to body */}
        {menuOpen &&
          createPortal(
            <div
              className="fixed z-[9999] min-w-[140px] rounded-lg border border-border bg-popover shadow-lg py-1 animate-in scale-in"
              style={{ left: menuPosition.x, top: menuPosition.y }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  onView();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-muted transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                View
              </button>
              <button
                onClick={() => {
                  onEdit();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-muted transition-colors"
              >
                <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                Edit
              </button>
              <button
                onClick={() => {
                  onCopy();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm hover:bg-muted transition-colors"
              >
                {copiedId === resource.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                    Copy URI
                  </>
                )}
              </button>
              <div className="h-px bg-border my-1" />
              <button
                onClick={() => {
                  onDelete();
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>,
            document.body
          )}
      </td>
    </tr>
  );
}

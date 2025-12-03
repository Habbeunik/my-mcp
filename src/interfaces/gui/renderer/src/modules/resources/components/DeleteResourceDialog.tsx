import { useState } from "react";
import { useResources } from "../hooks/useResources";
import type { ResourceResponseDTO } from "../../../types";
import { AlertTriangle, FileText, Type, Link2 } from "lucide-react";

interface DeleteResourceDialogProps {
  resource: ResourceResponseDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const typeIcons = {
  file: FileText,
  text: Type,
  url: Link2,
};

export function DeleteResourceDialog({
  resource,
  open,
  onOpenChange,
}: DeleteResourceDialogProps) {
  const { deleteResource } = useResources();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!open || !resource) return null;

  const Icon = typeIcons[resource.type];

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteResource(resource.id);
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
      />

      <div className="relative w-full max-w-sm bg-card rounded-xl border border-border shadow-elevation-3 animate-in scale-in">
        <div className="p-6 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          
          <h2 className="text-base font-semibold mb-2">Delete Resource?</h2>
          
          <div className="flex items-center justify-center gap-2 mb-4 p-3 bg-muted/30 rounded-lg">
            <Icon className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium truncate">{resource.name}</span>
          </div>
          
          <p className="text-sm text-muted-foreground mb-6">
            This will permanently remove this resource from your library and MCP server. 
            AI assistants will no longer be able to access it.
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => onOpenChange(false)}
              className="flex-1 h-9 text-sm font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1 h-9 text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-md disabled:opacity-50 transition-colors"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

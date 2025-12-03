import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../../shared/utils/cn";

const EMOJI_OPTIONS = [
  "📁", "📂", "📚", "📖", "📝", "📄", "📋", "📌",
  "💼", "🎯", "🔬", "🧪", "💡", "🎨", "🎬", "🎵",
  "🏠", "✨", "⭐", "🌟", "💫", "🔥", "❤️", "💚",
  "📊", "📈", "🗂️", "🗃️", "💾", "📦", "🎁", "🔖",
];

interface CreateCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; icon: string }) => Promise<void>;
  initialData?: { name: string; icon: string };
  mode?: "create" | "edit";
}

export function CreateCollectionDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  mode = "create",
}: CreateCollectionDialogProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [icon, setIcon] = useState(initialData?.icon ?? "📁");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName(initialData?.name ?? "");
      setIcon(initialData?.icon ?? "📁");
      setError("");
    }
  }, [open, initialData]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onOpenChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await onSubmit({ name: name.trim(), icon });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-sm bg-card rounded-xl border border-border shadow-elevation-3 animate-in scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold">
            {mode === "create" ? "New Collection" : "Edit Collection"}
          </h2>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 -mr-1 rounded-md hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-4">
          {/* Icon Selector */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-muted-foreground mb-2">
              Icon
            </label>
            <div className="grid grid-cols-8 gap-1 p-2 bg-muted/30 rounded-lg">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setIcon(emoji)}
                  className={cn(
                    "w-8 h-8 text-lg rounded-md flex items-center justify-center transition-all",
                    icon === emoji
                      ? "bg-primary/20 ring-2 ring-primary scale-110"
                      : "hover:bg-muted hover:scale-105"
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Name Input */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-muted-foreground mb-2">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Collection"
              autoFocus
              className="w-full h-9 px-3 text-sm bg-muted/50 border-0 rounded-lg focus:ring-2 focus:ring-ring/20 transition-all"
            />
          </div>

          {error && (
            <p className="text-xs text-destructive mb-4">{error}</p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-8 px-4 text-sm font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-8 px-4 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? "..." : mode === "create" ? "Create" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

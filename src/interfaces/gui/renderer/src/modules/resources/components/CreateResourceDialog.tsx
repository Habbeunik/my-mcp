import { useState, useEffect } from "react";
import { useCollections } from "../../collections/hooks/useCollections";
import { useResources } from "../hooks/useResources";
import {
  X,
  FileText,
  Type,
  Link2,
  Upload,
  ChevronDown,
  Check,
} from "lucide-react";
import { cn } from "../../../shared/utils/cn";

interface CreateResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TabType = "file" | "text" | "url";

export function CreateResourceDialog({
  open,
  onOpenChange,
}: CreateResourceDialogProps) {
  const [activeTab, setActiveTab] = useState<TabType>("file");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { collections } = useCollections();
  const { createResource } = useResources();

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [collectionDropdownOpen, setCollectionDropdownOpen] = useState(false);

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setCollectionId(collections[0]?.id || "");
      setContent("");
      setUrl("");
      setFile(null);
      setError("");
      setActiveTab("file");
    }
  }, [open, collections]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onOpenChange]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!name) {
        setName(selectedFile.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!collectionId) {
      setError("Please select a collection");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      if (activeTab === "file") {
        if (!file) {
          setError("Please select a file");
          setIsSubmitting(false);
          return;
        }
        const content = await file.arrayBuffer();
        await createResource({
          name: name.trim(),
          description: description.trim() || undefined,
          collectionId,
          type: "file",
          content: Buffer.from(content).toString("base64"),
          mimeType: file.type,
          originalFilename: file.name,
        });
      } else if (activeTab === "text") {
        if (!content.trim()) {
          setError("Content is required");
          setIsSubmitting(false);
          return;
        }
        await createResource({
          name: name.trim(),
          description: description.trim() || undefined,
          collectionId,
          type: "text",
          content: content.trim(),
        });
      } else {
        if (!url.trim()) {
          setError("URL is required");
          setIsSubmitting(false);
          return;
        }
        await createResource({
          name: name.trim(),
          description: description.trim() || undefined,
          collectionId,
          type: "url",
          content: "",
          sourceURL: url.trim(),
        });
      }
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create resource");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCollection = collections.find((c) => c.id === collectionId);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-card rounded-xl border border-border shadow-elevation-3 animate-in scale-in max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
          <h2 className="text-sm font-semibold">Add Resource</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 -mr-1 rounded-md hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 pt-4 shrink-0">
          <div className="segmented-control w-full grid grid-cols-3">
            {[
              { value: "file", icon: FileText, label: "File" },
              { value: "text", icon: Type, label: "Note" },
              { value: "url", icon: Link2, label: "URL" },
            ].map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setActiveTab(value as TabType)}
                className={cn(
                  "segmented-control-item flex items-center justify-center gap-1.5",
                  activeTab === value && "active"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Tab Content */}
          {activeTab === "file" && (
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">
                File
              </label>
              <label
                className={cn(
                  "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                  file
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
                )}
              >
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.txt,.md,.docx"
                  className="hidden"
                />
                {file ? (
                  <div className="text-center">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click or drag to upload
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PDF, TXT, MD, DOCX (max 10MB)
                    </p>
                  </div>
                )}
              </label>
            </div>
          )}

          {activeTab === "text" && (
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">
                Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your note here..."
                rows={6}
                className="w-full px-3 py-2 text-sm bg-muted/50 border-0 rounded-lg resize-none focus:ring-2 focus:ring-ring/20"
              />
              <p className="text-xs text-muted-foreground mt-1 text-right">
                {content.length} characters
              </p>
            </div>
          )}

          {activeTab === "url" && (
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-2">
                URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/page"
                className="w-full h-9 px-3 text-sm bg-muted/50 border-0 rounded-lg focus:ring-2 focus:ring-ring/20"
              />
            </div>
          )}

          {/* Common Fields */}
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-2">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Resource name"
              className="w-full h-9 px-3 text-sm bg-muted/50 border-0 rounded-lg focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-2">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description"
              className="w-full h-9 px-3 text-sm bg-muted/50 border-0 rounded-lg focus:ring-2 focus:ring-ring/20"
            />
          </div>

          {/* Collection Selector */}
          <div className="relative">
            <label className="block text-xs font-medium text-muted-foreground mb-2">
              Collection
            </label>
            <button
              type="button"
              onClick={() => setCollectionDropdownOpen(!collectionDropdownOpen)}
              className="w-full h-9 px-3 text-sm bg-muted/50 rounded-lg flex items-center justify-between focus:ring-2 focus:ring-ring/20"
            >
              {selectedCollection ? (
                <span className="flex items-center gap-2">
                  <span>{selectedCollection.icon}</span>
                  <span>{selectedCollection.name}</span>
                </span>
              ) : (
                <span className="text-muted-foreground">Select collection</span>
              )}
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>

            {collectionDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setCollectionDropdownOpen(false)}
                />
                <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-popover border border-border rounded-lg shadow-elevation-3 py-1 animate-in scale-in">
                  {collections.map((collection) => (
                    <button
                      key={collection.id}
                      type="button"
                      onClick={() => {
                        setCollectionId(collection.id);
                        setCollectionDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                    >
                      <span>{collection.icon}</span>
                      <span className="flex-1 text-left">{collection.name}</span>
                      {collectionId === collection.id && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-border bg-muted/30 shrink-0">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-8 px-4 text-sm font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="h-8 px-4 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-md disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import type { ResourceResponseDTO } from "../../../types";
import {
  X,
  FileText,
  Type,
  Link2,
  Calendar,
  Clock,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";

interface ResourceDetailDialogProps {
  resource: ResourceResponseDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const typeIcons = {
  file: FileText,
  text: Type,
  url: Link2,
};

const typeLabels = {
  file: "Document",
  text: "Note",
  url: "Web Page",
};

export function ResourceDetailDialog({
  resource,
  open,
  onOpenChange,
}: ResourceDetailDialogProps) {
  const [copiedUri, setCopiedUri] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);

  if (!open || !resource) return null;

  const Icon = typeIcons[resource.type];

  const handleCopyUri = async () => {
    await navigator.clipboard.writeText(resource.uri);
    setCopiedUri(true);
    setTimeout(() => setCopiedUri(false), 2000);
  };

  const handleCopyContent = async () => {
    await navigator.clipboard.writeText(resource.content);
    setCopiedContent(true);
    setTimeout(() => setCopiedContent(false), 2000);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
      />

      <div className="relative w-full max-w-2xl bg-card rounded-xl border border-border shadow-elevation-3 animate-in scale-in max-h-[85vh] overflow-hidden flex flex-col">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold truncate">{resource.name}</h2>
              <p className="text-xs text-muted-foreground">
                {typeLabels[resource.type]}
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1 -mr-1 rounded-md hover:bg-muted transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {resource.description && (
            <div>
              <h3 className="text-xs font-medium text-muted-foreground mb-2">Description</h3>
              <p className="text-sm">{resource.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Calendar className="w-3.5 h-3.5" />
                Created
              </div>
              <p className="text-sm font-medium">{formatDate(resource.createdAt)}</p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Clock className="w-3.5 h-3.5" />
                Updated
              </div>
              <p className="text-sm font-medium">{formatDate(resource.updatedAt)}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-medium text-muted-foreground">MCP Resource URI</h3>
              <button
                onClick={handleCopyUri}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {copiedUri ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <code className="block p-3 text-xs font-mono bg-muted/50 rounded-lg break-all">
              {resource.uri}
            </code>
          </div>

          {resource.metadata?.sourceURL && (
            <div>
              <h3 className="text-xs font-medium text-muted-foreground mb-2">Source</h3>
              <a
                href={resource.metadata.sourceURL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {resource.metadata.sourceURL}
              </a>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-medium text-muted-foreground">Content</h3>
              <button
                onClick={handleCopyContent}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {copiedContent ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <pre className="p-4 text-xs font-mono bg-muted/30 rounded-lg overflow-auto max-h-64 whitespace-pre-wrap">
                {resource.content || resource.contentPreview}
              </pre>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-border bg-muted/30 shrink-0">
          <button
            onClick={() => onOpenChange(false)}
            className="h-8 px-4 text-sm font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

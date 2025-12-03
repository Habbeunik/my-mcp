import { useState } from "react";
import { Input } from "../../../../shared/components/ui/input";
import { Label } from "../../../../shared/components/ui/label";
import { Textarea } from "../../../../shared/components/ui/textarea";
import { Button } from "../../../../shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../shared/components/ui/select";
import { Link2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import type { CollectionResponseDTO } from "../../../../types";
import { cn } from "../../../../shared/utils/cn";

interface URLImportFormProps {
  collections: CollectionResponseDTO[];
  onSubmit: (data: {
    name: string;
    description: string;
    collectionId: string;
    url: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export function URLImportForm({
  collections,
  onSubmit,
  isSubmitting,
}: URLImportFormProps) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [error, setError] = useState("");
  const [urlValid, setUrlValid] = useState<boolean | null>(null);

  const validateUrl = (value: string): boolean => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    if (value.trim()) {
      const isValid = validateUrl(value);
      setUrlValid(isValid);
      if (isValid && !name) {
        // Auto-suggest name from URL
        try {
          const parsed = new URL(value);
          const pathName = parsed.pathname.split("/").filter(Boolean).pop();
          const suggested = pathName || parsed.hostname.replace("www.", "");
          setName(suggested.replace(/-|_/g, " ").slice(0, 50));
        } catch {
          // ignore
        }
      }
    } else {
      setUrlValid(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !name.trim() || !collectionId) {
      setError("Please fill in all required fields");
      return;
    }
    if (!validateUrl(url)) {
      setError("Please enter a valid URL");
      return;
    }
    setError("");
    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      collectionId,
      url: url.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* URL Input */}
      <div className="space-y-2">
        <Label htmlFor="url">URL *</Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Link2 className="w-4 h-4" />
          </div>
          <Input
            id="url"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://example.com/page"
            className={cn(
              "pl-10 pr-10",
              urlValid === true &&
                "border-emerald-500 focus-visible:ring-emerald-500",
              urlValid === false &&
                "border-destructive focus-visible:ring-destructive"
            )}
          />
          {url && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {urlValid === true ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : urlValid === false ? (
                <AlertCircle className="w-4 h-4 text-destructive" />
              ) : null}
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          The content from this URL will be extracted and saved
        </p>
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Resource name"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this resource..."
          className="min-h-[80px]"
        />
      </div>

      {/* Collection */}
      <div className="space-y-2">
        <Label>Collection *</Label>
        <Select value={collectionId} onValueChange={setCollectionId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a collection" />
          </SelectTrigger>
          <SelectContent>
            {collections.map((collection) => (
              <SelectItem key={collection.id} value={collection.id}>
                <span className="flex items-center gap-2">
                  <span>{collection.icon}</span>
                  <span>{collection.name}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || !urlValid}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Fetching content...
          </>
        ) : (
          "Import from URL"
        )}
      </Button>
    </form>
  );
}

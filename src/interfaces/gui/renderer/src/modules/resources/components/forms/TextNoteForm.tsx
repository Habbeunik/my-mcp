import { useState, useEffect } from "react";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../../shared/components/ui/tabs";
import type { CollectionResponseDTO } from "../../../../types";

interface TextNoteFormProps {
  collections: CollectionResponseDTO[];
  onSubmit: (data: {
    name: string;
    description: string;
    collectionId: string;
    content: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export function TextNoteForm({
  collections,
  onSubmit,
  isSubmitting,
}: TextNoteFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [content, setContent] = useState("");
  const [previewMode, setPreviewMode] = useState<"write" | "preview">("write");
  const [error, setError] = useState("");

  // Character count
  const charCount = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim() || !collectionId) {
      setError("Please fill in all required fields");
      return;
    }
    setError("");
    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      collectionId,
      content: content.trim(),
    });
  };

  // Simple markdown preview (very basic)
  const renderPreview = (text: string) => {
    return text
      .replace(
        /^### (.*$)/gim,
        '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>'
      )
      .replace(
        /^## (.*$)/gim,
        '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>'
      )
      .replace(
        /^# (.*$)/gim,
        '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>'
      )
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(
        /`(.*?)`/g,
        '<code class="px-1 py-0.5 rounded bg-muted text-sm">$1</code>'
      )
      .replace(/\n/g, "<br />");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Note title"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description..."
        />
      </div>

      {/* Content with Write/Preview tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Content *</Label>
          <span className="text-xs text-muted-foreground">
            {charCount} chars • {wordCount} words
          </span>
        </div>
        <Tabs
          value={previewMode}
          onValueChange={(v) => setPreviewMode(v as "write" | "preview")}
        >
          <TabsList className="mb-2">
            <TabsTrigger value="write">Write</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="write">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note here... Supports basic **markdown**"
              className="min-h-[200px] font-mono text-sm"
            />
          </TabsContent>
          <TabsContent value="preview">
            <div className="min-h-[200px] rounded-lg border border-input bg-background p-3 overflow-auto">
              {content ? (
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: renderPreview(content) }}
                />
              ) : (
                <p className="text-muted-foreground text-sm">
                  Nothing to preview
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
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
        disabled={isSubmitting || !content.trim()}
      >
        {isSubmitting ? "Creating..." : "Create Note"}
      </Button>
    </form>
  );
}

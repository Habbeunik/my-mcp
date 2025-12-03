import type { SearchResultDTO } from "../../../types";
import { Badge } from "../../../shared/components/ui/badge";
import { FileText, Type, Link2, Search } from "lucide-react";
import { cn } from "../../../shared/utils/cn";

interface SearchResultsProps {
  results: SearchResultDTO[];
  query: string;
  isSearching: boolean;
  onResultClick: (result: SearchResultDTO) => void;
}

type ResourceType = "file" | "text" | "url";

const typeIcons: Record<ResourceType, typeof FileText> = {
  file: FileText,
  text: Type,
  url: Link2,
};

const typeColors: Record<ResourceType, "file" | "text" | "url"> = {
  file: "file",
  text: "text",
  url: "url",
};

export function SearchResults({
  results,
  query,
  isSearching,
  onResultClick,
}: SearchResultsProps) {
  if (!query.trim()) {
    return null;
  }

  if (isSearching) {
    return (
      <div className="p-8 text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Searching...</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
          <Search className="w-6 h-6 text-muted-foreground" />
        </div>
        <p className="font-medium mb-1">No results found</p>
        <p className="text-sm text-muted-foreground">
          Try searching with different keywords
        </p>
      </div>
    );
  }

  // Highlight matching text
  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;

    const regex = new RegExp(
      `(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);

    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark
          key={i}
          className="bg-yellow-200 dark:bg-yellow-900/50 text-foreground px-0.5 rounded"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="p-4">
      <p className="text-sm text-muted-foreground mb-4">
        Found {results.length} {results.length === 1 ? "result" : "results"} for
        "{query}"
      </p>

      <div className="space-y-2">
        {results.map((result) => {
          const Icon = typeIcons[result.type];

          return (
            <div
              key={result.id}
              onClick={() => onResultClick(result)}
              className="group flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:bg-muted/30 hover:border-primary/20 transition-all duration-200 cursor-pointer"
            >
              <div
                className={cn(
                  "flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center",
                  result.type === "file" && "bg-blue-500/10",
                  result.type === "text" && "bg-emerald-500/10",
                  result.type === "url" && "bg-amber-500/10"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4",
                    result.type === "file" && "text-blue-500",
                    result.type === "text" && "text-emerald-500",
                    result.type === "url" && "text-amber-500"
                  )}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium truncate">
                    {highlightMatch(result.name, query)}
                  </h4>
                  <Badge
                    variant={typeColors[result.type]}
                    className="flex-shrink-0"
                  >
                    {result.type}
                  </Badge>
                </div>

                {result.description && (
                  <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                    {highlightMatch(result.description, query)}
                  </p>
                )}

                {result.matchContext && (
                  <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-2 line-clamp-2 font-mono">
                    ...{highlightMatch(result.matchContext, query)}...
                  </div>
                )}
              </div>

              {result.score !== undefined && (
                <div className="flex-shrink-0 text-xs text-muted-foreground">
                  {Math.round(result.score * 100)}%
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

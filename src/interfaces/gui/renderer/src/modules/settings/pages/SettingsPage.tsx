import { useState, useEffect } from "react";
import { useAppStore } from "../../../shared/store/app-store";
import {
  Server,
  Palette,
  Info,
  ExternalLink,
  Copy,
  Check,
  Moon,
  Sun,
  Monitor,
  Circle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../../../shared/utils/cn";

export function SettingsPage() {
  const { mcpPort, setMcpPort, mcpServerStatus, theme, setTheme } = useAppStore();
  const [portValue, setPortValue] = useState(mcpPort.toString());
  const [isSavingPort, setIsSavingPort] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const port = await window.api.config.getPort();
        setMcpPort(port);
        setPortValue(port.toString());

        const savedTheme = await window.api.config.getTheme();
        setTheme(savedTheme);
      } catch (error) {
        console.error("Failed to load settings:", error);
      }
    };
    loadSettings();
  }, [setMcpPort, setTheme]);

  const handleSavePort = async () => {
    const newPort = parseInt(portValue, 10);
    if (isNaN(newPort) || newPort < 1024 || newPort > 65535) return;

    setIsSavingPort(true);
    try {
      await window.api.config.setPort(newPort);
      setMcpPort(newPort);
    } catch (error) {
      console.error("Failed to save port:", error);
    } finally {
      setIsSavingPort(false);
    }
  };

  const handleThemeChange = async (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    try {
      await window.api.config.setTheme(newTheme);
    } catch (error) {
      console.error("Failed to save theme:", error);
    }

    if (newTheme === "system") {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", isDark);
    } else {
      document.documentElement.classList.toggle("dark", newTheme === "dark");
    }
  };

  const handleCopyConfig = async () => {
    const config = JSON.stringify(
      {
        mcpServers: {
          "personal-mcp": {
            command: "node",
            args: ["path/to/mcp-server.js"],
          },
        },
      },
      null,
      2
    );
    await navigator.clipboard.writeText(config);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* MCP Server */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-sm font-semibold">MCP Server</h2>
        </div>

        <div className="bg-card rounded-lg border border-border divide-y divide-border shadow-elevation-1">
          {/* Status */}
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-medium">Server Status</p>
              <p className="text-xs text-muted-foreground">
                Local MCP server for AI assistants
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  mcpServerStatus === "running" && "bg-emerald-500",
                  mcpServerStatus === "stopped" && "bg-zinc-400",
                  mcpServerStatus === "error" && "bg-red-500"
                )}
              />
              <span className="text-sm text-muted-foreground capitalize">
                {mcpServerStatus}
              </span>
            </div>
          </div>

          {/* Port */}
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-medium">Port</p>
              <p className="text-xs text-muted-foreground">
                Default: 3001 (requires restart)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={portValue}
                onChange={(e) => setPortValue(e.target.value)}
                min={1024}
                max={65535}
                className="w-20 h-8 px-2 text-sm text-right bg-muted border-0 rounded-md focus:ring-2 focus:ring-ring/20"
              />
              <button
                onClick={handleSavePort}
                disabled={isSavingPort || portValue === mcpPort.toString()}
                className="h-8 px-3 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSavingPort ? "..." : "Save"}
              </button>
            </div>
          </div>

          {/* Claude Config */}
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">Claude Desktop Config</p>
              <button
                onClick={handleCopyConfig}
                className="flex items-center gap-1 h-7 px-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
              >
                {copied ? (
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
            <pre className="p-3 text-xs font-mono bg-muted rounded-md overflow-x-auto">
              {JSON.stringify(
                {
                  mcpServers: {
                    "personal-mcp": {
                      command: "node",
                      args: ["path/to/mcp-server.js"],
                    },
                  },
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Appearance</h2>
        </div>

        <div className="bg-card rounded-lg border border-border shadow-elevation-1 p-4">
          <p className="text-sm font-medium mb-3">Theme</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "light", icon: Sun, label: "Light" },
              { value: "dark", icon: Moon, label: "Dark" },
              { value: "system", icon: Monitor, label: "System" },
            ].map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                onClick={() => handleThemeChange(value as "light" | "dark" | "system")}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all",
                  theme === value
                    ? "border-primary bg-primary/5"
                    : "border-transparent bg-muted/50 hover:bg-muted"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{label}</span>
                {theme === value && (
                  <CheckCircle2 className="w-4 h-4 text-primary absolute top-2 right-2" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-sm font-semibold">About</h2>
        </div>

        <div className="bg-card rounded-lg border border-border divide-y divide-border shadow-elevation-1">
          <div className="flex items-center justify-between p-4">
            <span className="text-sm text-muted-foreground">Version</span>
            <span className="text-sm font-mono">1.0.0</span>
          </div>
          <div className="flex items-center justify-between p-4">
            <span className="text-sm text-muted-foreground">License</span>
            <span className="text-sm">MIT</span>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground mb-3">
              MCP Resource Manager helps you turn your documents and knowledge into
              MCP resources that AI assistants like Claude can access.
            </p>
            <div className="flex gap-2">
              <a
                href="https://github.com/anthropics/mcp"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 h-8 px-3 text-xs font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Documentation
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 h-8 px-3 text-xs font-medium bg-muted hover:bg-muted/80 rounded-md transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                GitHub
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

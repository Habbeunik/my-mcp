import { app, BrowserWindow } from "electron";
import path from "path";
import { DatabaseConnection } from "../../../infrastructure/persistence/sqlite/DatabaseConnection";
import { SQLiteResourceRepository } from "../../../infrastructure/persistence/sqlite/SQLiteResourceRepository";
import { SQLiteCollectionRepository } from "../../../infrastructure/persistence/sqlite/SQLiteCollectionRepository";
import { FileProcessorFactory } from "../../../infrastructure/file-processing/FileProcessorFactory";
import { FlexSearchIndexer } from "../../../infrastructure/search/FlexSearchIndexer";
import { ResourceService } from "../../../application/services/ResourceService";
import { CollectionService } from "../../../application/services/CollectionService";
import { SearchService } from "../../../application/services/SearchService";
import { ConfigurationService } from "../../../application/services/ConfigurationService";
import { MCPServer } from "../../mcp/server/MCPServer";
import { registerIPCHandlers } from "./ipc/handlers";

console.log("[Main] Application starting...");
console.log("[Main] Node version:", process.version);
console.log("[Main] Electron version:", process.versions.electron);
console.log("[Main] Chrome version:", process.versions.chrome);

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require("electron-squirrel-startup")) {
  console.log("[Main] Squirrel startup detected, quitting...");
  app.quit();
}

let mainWindow: BrowserWindow | null = null;
let mcpServer: MCPServer | null = null;

const createWindow = () => {
  console.log("[Main] Creating main window...");
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  console.log(
    "[Main] Preload path:",
    path.join(__dirname, "../preload/preload.js")
  );

  // electron-vite sets ELECTRON_RENDERER_URL in dev mode
  const devServerUrl =
    process.env.ELECTRON_RENDERER_URL || process.env.VITE_DEV_SERVER_URL;
  console.log("[Main] Dev server URL:", devServerUrl);
  console.log("[Main] Is development:", !!devServerUrl);

  if (devServerUrl) {
    console.log("[Main] Loading dev server URL:", devServerUrl);
    mainWindow.loadURL(devServerUrl);
    mainWindow.webContents.openDevTools(); // Open DevTools in development
  } else {
    const indexPath = path.join(__dirname, "../renderer/index.html");
    console.log("[Main] Loading production file:", indexPath);
    mainWindow.loadFile(indexPath);
  }

  mainWindow.webContents.on("did-finish-load", () => {
    console.log("[Main] Window finished loading");
  });

  mainWindow.webContents.on(
    "did-fail-load",
    (event, errorCode, errorDescription) => {
      console.error(
        "[Main] Window failed to load:",
        errorCode,
        errorDescription
      );
    }
  );
};

const initializeServices = async () => {
  console.log("[Main] Initializing services...");

  try {
    // Infrastructure
    console.log("[Main] Initializing database connection...");
    DatabaseConnection.getInstance(); // Init DB
    console.log("[Main] Database connection initialized");

    console.log("[Main] Creating repositories...");
    const resourceRepo = new SQLiteResourceRepository();
    const collectionRepo = new SQLiteCollectionRepository();
    console.log("[Main] Repositories created");

    console.log("[Main] Creating file processor factory...");
    const fileProcessorFactory = new FileProcessorFactory();
    console.log("[Main] File processor factory created");

    console.log("[Main] Creating search indexer...");
    const searchIndexer = new FlexSearchIndexer();
    console.log("[Main] Search indexer created");

    // Services
    console.log("[Main] Creating services...");
    const resourceService = new ResourceService(
      resourceRepo,
      fileProcessorFactory,
      searchIndexer
    );
    const collectionService = new CollectionService(collectionRepo);
    const searchService = new SearchService(searchIndexer, resourceRepo);
    const configService = new ConfigurationService();
    console.log("[Main] Services created");

    // Re-index search on startup (async)
    console.log("[Main] Starting search re-indexing...");
    searchService.reindexAll().catch((err) => {
      console.error("[Main] Search re-indexing failed:", err);
    });

    // MCP Server
    console.log("[Main] Starting MCP Server...");
    mcpServer = new MCPServer(resourceService, configService);
    try {
      await mcpServer.start();
      console.log("[Main] MCP Server started successfully");
    } catch (err) {
      console.error("[Main] Failed to start MCP Server:", err);
    }

    // IPC
    console.log("[Main] Registering IPC handlers...");
    registerIPCHandlers(
      resourceService,
      collectionService,
      searchService,
      configService
    );
    console.log("[Main] IPC handlers registered");

    console.log("[Main] All services initialized successfully");
  } catch (error) {
    console.error("[Main] CRITICAL: Failed to initialize services:", error);
    throw error;
  }
};

app.on("ready", async () => {
  console.log("[Main] App ready event received");
  console.log("[Main] User data path:", app.getPath("userData"));

  try {
    await initializeServices();
    createWindow();
  } catch (error) {
    console.error("[Main] Failed to initialize app:", error);
  }
});

app.on("window-all-closed", () => {
  console.log("[Main] All windows closed");
  if (process.platform !== "darwin") {
    console.log("[Main] Quitting app (non-darwin)");
    app.quit();
  }
});

app.on("activate", () => {
  console.log("[Main] App activated");
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on("before-quit", async () => {
  console.log("[Main] Before quit event");
  if (mcpServer) {
    console.log("[Main] Stopping MCP server...");
    await mcpServer.stop();
    console.log("[Main] MCP server stopped");
  }
});

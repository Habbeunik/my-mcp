export interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface MCPResourceContent {
  uri: string;
  mimeType: string;
  text?: string;
  blob?: string; // Base64 encoded
}

export interface MCPListResourcesResponse {
  resources: MCPResource[];
}

export interface MCPReadResourceResponse {
  contents: MCPResourceContent[];
}

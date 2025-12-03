export interface CreateResourceDTO {
  name: string;
  description?: string;
  collectionId: string;
  type: 'file' | 'text' | 'url';
  content: string | Buffer;
  mimeType?: string; // Optional, inferred if not provided for files
  sourceURL?: string;
  originalFilename?: string;
}

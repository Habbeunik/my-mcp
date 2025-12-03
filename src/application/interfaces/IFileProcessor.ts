export interface ProcessedContent {
  text: string;
  metadata: Record<string, any>;
}

export interface IFileProcessor {
  canProcess(mimeType: string, extension: string): boolean;
  process(buffer: Buffer, originalFilename?: string): Promise<ProcessedContent>;
}

import { IFileProcessor, ProcessedContent } from '../../../application/interfaces/IFileProcessor';

export class TextProcessor implements IFileProcessor {
  canProcess(mimeType: string, extension: string): boolean {
    return (
      mimeType.startsWith('text/') ||
      extension.toLowerCase() === '.txt' ||
      extension.toLowerCase() === '.json' ||
      extension.toLowerCase() === '.js' ||
      extension.toLowerCase() === '.ts'
    );
  }

  async process(buffer: Buffer, originalFilename?: string): Promise<ProcessedContent> {
    const text = buffer.toString('utf-8');
    
    return {
      text: text,
      metadata: {
        format: 'text',
      },
    };
  }
}

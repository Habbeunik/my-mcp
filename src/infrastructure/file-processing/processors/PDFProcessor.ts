const pdf = require('pdf-parse');
import { IFileProcessor, ProcessedContent } from '../../../application/interfaces/IFileProcessor';

export class PDFProcessor implements IFileProcessor {
  canProcess(mimeType: string, extension: string): boolean {
    return mimeType === 'application/pdf' || extension.toLowerCase() === '.pdf';
  }

  async process(buffer: Buffer, originalFilename?: string): Promise<ProcessedContent> {
    const data = await pdf(buffer);
    
    return {
      text: data.text,
      metadata: {
        pageCount: data.numpages,
        info: data.info,
        metadata: data.metadata,
        version: data.version,
      },
    };
  }
}

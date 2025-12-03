import mammoth from 'mammoth';
import { IFileProcessor, ProcessedContent } from '../../../application/interfaces/IFileProcessor';

export class DOCXProcessor implements IFileProcessor {
  canProcess(mimeType: string, extension: string): boolean {
    return (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      extension.toLowerCase() === '.docx'
    );
  }

  async process(buffer: Buffer, originalFilename?: string): Promise<ProcessedContent> {
    const result = await mammoth.extractRawText({ buffer });
    
    return {
      text: result.value,
      metadata: {
        messages: result.messages,
      },
    };
  }
}

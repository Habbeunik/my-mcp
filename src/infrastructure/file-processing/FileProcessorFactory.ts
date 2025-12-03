import { IFileProcessor } from '../../application/interfaces/IFileProcessor';
import { PDFProcessor } from './processors/PDFProcessor';
import { DOCXProcessor } from './processors/DOCXProcessor';
import { MarkdownProcessor } from './processors/MarkdownProcessor';
import { TextProcessor } from './processors/TextProcessor';

export class FileProcessorFactory {
  private processors: IFileProcessor[];

  constructor() {
    this.processors = [
      new PDFProcessor(),
      new DOCXProcessor(),
      new MarkdownProcessor(),
      new TextProcessor(), // Fallback for text-like
    ];
  }

  getProcessor(mimeType: string, extension: string): IFileProcessor {
    const processor = this.processors.find(p => p.canProcess(mimeType, extension));
    if (!processor) {
      throw new Error(`No processor found for mimeType: ${mimeType}, extension: ${extension}`);
    }
    return processor;
  }
}

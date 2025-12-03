import { Document } from 'flexsearch';
import { Resource } from '../../domain/entities/Resource';

export class FlexSearchIndexer {
  private index: Document<any, any>;

  constructor() {
    this.index = new Document({
      document: {
        id: 'id',
        index: ['name', 'description', 'content'],
        store: ['id', 'name', 'description', 'collectionId', 'type', 'createdAt'],
      },
      tokenize: 'forward',
    });
  }

  add(resource: Resource): void {
    this.index.add({
      id: resource.id,
      name: resource.name,
      description: resource.description,
      content: resource.content.text,
      collectionId: resource.collectionId,
      type: resource.type,
      createdAt: resource.createdAt,
    });
  }

  remove(id: string): void {
    this.index.remove(id);
  }

  async search(query: string, limit: number = 20): Promise<any[]> {
    const results = await this.index.search(query, {
      limit,
      enrich: true,
    });

    if (results.length === 0) return [];

    // Flatten results from multiple fields
    const uniqueDocs = new Map<string, any>();
    
    for (const fieldResult of results) {
      for (const doc of fieldResult.result) {
        const id = String(doc.id);
        if (!uniqueDocs.has(id)) {
          uniqueDocs.set(id, doc.doc);
        }
      }
    }

    return Array.from(uniqueDocs.values());
  }
}

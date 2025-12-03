import { FlexSearchIndexer } from '../../infrastructure/search/FlexSearchIndexer';
import { SearchResultDTO } from '../dto/SearchResultDTO';
import { IResourceRepository } from '../../domain/repositories';

export class SearchService {
  constructor(
    private searchIndexer: FlexSearchIndexer,
    private resourceRepo: IResourceRepository
  ) {}

  async search(query: string, limit: number = 20): Promise<SearchResultDTO[]> {
    const results = await this.searchIndexer.search(query, limit);
    
    // Enrich results with fresh data from repo if needed, or just map
    // For MVP, mapping index results is fine, but let's try to get fresh data
    // to ensure we don't show stale content if index is slightly out of sync (though we sync on save)
    
    // Actually, fetching N resources individually might be slow.
    // Let's trust the index for search results list, but maybe not full content.
    
    return results.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      collectionId: r.collectionId,
      type: r.type,
      uri: `resource://${r.collectionId}/${r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      contentPreview: (r.content || '').substring(0, 200),
      metadata: {},
      createdAt: r.createdAt,
      updatedAt: r.createdAt,
      matchContext: '...', // FlexSearch enrich might provide this, need to check types
    }));
  }
  
  async reindexAll(): Promise<void> {
    const resources = await this.resourceRepo.findAll();
    for (const resource of resources) {
      this.searchIndexer.add(resource);
    }
  }
}

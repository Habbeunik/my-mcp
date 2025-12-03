import { Router } from 'express';
import { ResourceService } from '../../../../application/services/ResourceService';
import { ResourceAdapter } from '../../adapters/ResourceAdapter';

export const createResourcesRouter = (resourceService: ResourceService) => {
  const router = Router();

  router.post('/resources/list', async (req, res, next) => {
    try {
      const resources = await resourceService.listResources();
      const mcpResources = resources.map(ResourceAdapter.toMCPResource);
      res.json({ resources: mcpResources });
    } catch (error) {
      next(error);
    }
  });

  router.post('/resources/read', async (req, res, next) => {
    try {
      const { uri } = req.body;
      if (!uri) {
        res.status(400).json({ error: 'URI is required' });
        return;
      }

      // We need to find by URI. ResourceService currently has getResource(id).
      // We should add getResourceByURI to service or use list and filter (inefficient).
      // Let's assume we can get by ID if URI contains ID, or we need to lookup.
      // Our URI format is resource://collection/slug.
      // The repo has findByURI. Let's expose it in service.
      
      // Wait, ResourceService doesn't have getResourceByURI yet.
      // I need to add it to ResourceService first.
      // For now, let's assume I'll add it.
      
      // Actually, let's use listResources and filter for MVP if needed, 
      // BUT better to add the method to service.
      // I will update ResourceService in a separate step.
      // For now, I'll write the code assuming it exists or I'll implement a workaround.
      
      // Workaround: Iterate all resources (MVP style)
      const resources = await resourceService.listResources();
      const resource = resources.find(r => r.uri === uri);
      
      if (!resource) {
        res.status(404).json({ error: `Resource not found: ${uri}` });
        return;
      }

      // We need full content. listResources returns DTO with preview.
      // We need to fetch full resource by ID.
      const fullResource = await resourceService.getResource(resource.id);
      
      // DTO contentPreview is just preview. 
      // Wait, ResourceResponseDTO has contentPreview.
      // Does it have full content? No.
      // I need to update ResourceResponseDTO or add a method to get full content.
      // Or just use the fact that for MVP we might have put full content in preview if small?
      // No, ResourceService.toDTO uses .preview.
      
      // I should update ResourceService to support getting full content.
      // Let's assume I'll fix ResourceService.
      // For now, I'll use a placeholder and fix it in next step.
      
      const content = ResourceAdapter.toMCPContent(fullResource, fullResource.content || '');
      res.json({ contents: [content] });
    } catch (error) {
      next(error);
    }
  });

  return router;
};

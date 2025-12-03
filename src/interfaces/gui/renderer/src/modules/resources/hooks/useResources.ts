import { useCallback, useEffect } from "react";
import { useAppStore } from "../../../shared/store/app-store";
import type { CreateResourceDTO, UpdateResourceDTO } from "../../../types";

export function useResources() {
  const {
    resources,
    selectedResource,
    resourcesLoading,
    selectedCollectionId,
    setResources,
    addResource,
    updateResource: updateResourceInStore,
    removeResource,
    setSelectedResource,
    setResourcesLoading,
  } = useAppStore();

  const loadResources = useCallback(
    async (collectionId?: string) => {
      setResourcesLoading(true);
      try {
        const result = await window.api.resources.list(collectionId);
        setResources(result);
      } catch (error) {
        console.error("Failed to load resources:", error);
      } finally {
        setResourcesLoading(false);
      }
    },
    [setResources, setResourcesLoading]
  );

  const createResource = useCallback(
    async (dto: CreateResourceDTO) => {
      try {
        const created = await window.api.resources.create(dto);
        addResource(created);
        return created;
      } catch (error) {
        console.error("Failed to create resource:", error);
        throw error;
      }
    },
    [addResource]
  );

  const getResource = useCallback(
    async (id: string) => {
      try {
        const resource = await window.api.resources.get(id);
        setSelectedResource(resource);
        return resource;
      } catch (error) {
        console.error("Failed to get resource:", error);
        throw error;
      }
    },
    [setSelectedResource]
  );

  const updateResource = useCallback(
    async (dto: UpdateResourceDTO) => {
      try {
        const updated = await window.api.resources.update(dto);
        updateResourceInStore(updated);
        return updated;
      } catch (error) {
        console.error("Failed to update resource:", error);
        throw error;
      }
    },
    [updateResourceInStore]
  );

  const deleteResource = useCallback(
    async (id: string) => {
      try {
        await window.api.resources.delete(id);
        removeResource(id);
      } catch (error) {
        console.error("Failed to delete resource:", error);
        throw error;
      }
    },
    [removeResource]
  );

  const selectResource = useCallback(
    (resource: typeof selectedResource) => {
      setSelectedResource(resource);
    },
    [setSelectedResource]
  );

  useEffect(() => {
    loadResources(selectedCollectionId ?? undefined);
  }, [loadResources, selectedCollectionId]);

  return {
    resources,
    selectedResource,
    resourcesLoading,
    loadResources,
    createResource,
    getResource,
    updateResource,
    deleteResource,
    selectResource,
  };
}

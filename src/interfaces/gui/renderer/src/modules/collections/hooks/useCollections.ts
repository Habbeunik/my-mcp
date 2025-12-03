import { useCallback, useEffect } from "react";
import { useAppStore } from "../../../shared/store/app-store";
import type { CreateCollectionDTO, UpdateCollectionDTO } from "../../../types";

export function useCollections() {
  const {
    collections,
    selectedCollectionId,
    collectionsLoading,
    setCollections,
    addCollection,
    updateCollection: updateCollectionInStore,
    removeCollection,
    setSelectedCollectionId,
    setCollectionsLoading,
  } = useAppStore();

  const loadCollections = useCallback(async () => {
    setCollectionsLoading(true);
    try {
      const result = await window.api.collections.list();
      setCollections(result);
    } catch (error) {
      console.error("Failed to load collections:", error);
    } finally {
      setCollectionsLoading(false);
    }
  }, [setCollections, setCollectionsLoading]);

  const createCollection = useCallback(
    async (dto: CreateCollectionDTO) => {
      try {
        const created = await window.api.collections.create(dto);
        addCollection(created);
        return created;
      } catch (error) {
        console.error("Failed to create collection:", error);
        throw error;
      }
    },
    [addCollection]
  );

  const updateCollection = useCallback(
    async (dto: UpdateCollectionDTO) => {
      try {
        const updated = await window.api.collections.update(dto);
        updateCollectionInStore(updated);
        return updated;
      } catch (error) {
        console.error("Failed to update collection:", error);
        throw error;
      }
    },
    [updateCollectionInStore]
  );

  const deleteCollection = useCallback(
    async (id: string) => {
      try {
        await window.api.collections.delete(id);
        removeCollection(id);
      } catch (error) {
        console.error("Failed to delete collection:", error);
        throw error;
      }
    },
    [removeCollection]
  );

  const selectCollection = useCallback(
    (id: string | null) => {
      setSelectedCollectionId(id);
    },
    [setSelectedCollectionId]
  );

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  const selectedCollection = collections.find(
    (c) => c.id === selectedCollectionId
  );

  return {
    collections,
    selectedCollection,
    selectedCollectionId,
    collectionsLoading,
    loadCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    selectCollection,
  };
}

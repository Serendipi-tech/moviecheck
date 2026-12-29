import { useMutation, useQuery } from "@apollo/client/react";
import { DELETE_SAVED_FILTER, SAVE_FILTER } from "../../gql_crud/savedFilter/mutations";
import { MY_SAVED_FILTERS } from "../../gql_crud/savedFilter/queries";
import type { DiscoverFiltersShape, SavedFilter } from "../../types/domain";

export function useSavedFilters() {
  const { data, loading, error } = useQuery<{ mySavedFilters: SavedFilter[] }>(MY_SAVED_FILTERS);
  const refetchQueries = [{ query: MY_SAVED_FILTERS }];

  const [saveFilterMutation] = useMutation(SAVE_FILTER, { refetchQueries });
  const [deleteSavedFilterMutation] = useMutation(DELETE_SAVED_FILTER, { refetchQueries });

  const saveFilter = (name: string, params: DiscoverFiltersShape) => saveFilterMutation({ variables: { name, params } });
  const deleteSavedFilter = (filterId: string) => deleteSavedFilterMutation({ variables: { filterId } });

  // saveFilter fa upsert per nome: rinominare creerebbe una riga nuova e lascerebbe
  // quella vecchia orfana. Si salva prima la nuova (se fallisce, non si perde
  // nulla), poi si elimina la vecchia solo se il nome è davvero cambiato.
  const updateSavedFilter = async (filter: SavedFilter, name: string, params: DiscoverFiltersShape) => {
    await saveFilter(name, params);
    if (name !== filter.name) {
      await deleteSavedFilter(filter.id);
    }
  };

  return {
    savedFilters: data?.mySavedFilters ?? [],
    loading,
    error,
    saveFilter,
    deleteSavedFilter,
    updateSavedFilter,
  };
}

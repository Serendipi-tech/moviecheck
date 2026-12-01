import { useMutation, useQuery } from "@apollo/client/react";
import { DELETE_SAVED_FILTER, SAVE_FILTER } from "../../gql_crud/savedFilter/mutations";
import { MY_SAVED_FILTERS } from "../../gql_crud/savedFilter/queries";
import type { DiscoverFiltersShape, SavedFilter } from "../../types/domain";

export function useSavedFilters() {
  const { data, loading, error } = useQuery<{ mySavedFilters: SavedFilter[] }>(MY_SAVED_FILTERS);
  const refetchQueries = [{ query: MY_SAVED_FILTERS }];

  const [saveFilterMutation] = useMutation(SAVE_FILTER, { refetchQueries });
  const [deleteSavedFilterMutation] = useMutation(DELETE_SAVED_FILTER, { refetchQueries });

  return {
    savedFilters: data?.mySavedFilters ?? [],
    loading,
    error,
    saveFilter: (name: string, params: DiscoverFiltersShape) =>
      saveFilterMutation({ variables: { name, params } }),
    deleteSavedFilter: (filterId: string) => deleteSavedFilterMutation({ variables: { filterId } }),
  };
}

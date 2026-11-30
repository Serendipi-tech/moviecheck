import { useMutation, useQuery } from "@apollo/client/react";
import {
  ADD_ITEM_TO_LIST,
  CREATE_LIST,
  DELETE_LIST,
  REMOVE_ITEM_FROM_LIST,
} from "../../gql_crud/list/mutations";
import { MY_LISTS } from "../../gql_crud/list/queries";
import type { ListSummary, MediaType } from "../../types/domain";

export function useLists() {
  const { data, loading, error } = useQuery<{ myLists: ListSummary[] }>(MY_LISTS);
  const refetchQueries = [{ query: MY_LISTS }];
  // Aggiungere/togliere un titolo cambia anche itemCount (MY_LISTS) E il contenuto
  // mostrato da una ListDetailScreen già aperta sulla stessa lista (LIST_MEDIA):
  // senza il nome "ListMedia", quella schermata restava con la lista vecchia.
  const itemRefetchQueries = [...refetchQueries, "ListMedia"];

  const [createListMutation] = useMutation(CREATE_LIST, { refetchQueries });
  const [deleteListMutation] = useMutation(DELETE_LIST, { refetchQueries });
  const [addItemMutation] = useMutation(ADD_ITEM_TO_LIST, { refetchQueries: itemRefetchQueries });
  const [removeItemMutation] = useMutation(REMOVE_ITEM_FROM_LIST, { refetchQueries: itemRefetchQueries });

  return {
    lists: data?.myLists ?? [],
    loading,
    error,
    createList: (name: string) => createListMutation({ variables: { name } }),
    deleteList: (listId: string) => deleteListMutation({ variables: { listId } }),
    addItemToList: (listId: string, tmdbId: number, mediaType: MediaType) =>
      addItemMutation({ variables: { listId, tmdbId, mediaType } }),
    removeItemFromList: (listId: string, tmdbId: number, mediaType: MediaType) =>
      removeItemMutation({ variables: { listId, tmdbId, mediaType } }),
  };
}

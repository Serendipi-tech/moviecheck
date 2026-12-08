import { useMutation, useQuery } from "@apollo/client/react";
import {
  ADD_ITEM_TO_LIST,
  CREATE_LIST,
  DELETE_LIST,
  REMOVE_ITEM_FROM_LIST,
  SET_LIST_PRIVATE,
} from "../../gql_crud/list/mutations";
import { MY_LISTS } from "../../gql_crud/list/queries";
import type { ListSummary, MediaType } from "../../types/domain";

export function useLists() {
  const { data, loading, error } = useQuery<{ myLists: ListSummary[] }>(MY_LISTS);
  const refetchQueries = [{ query: MY_LISTS }];
  // Aggiungere/togliere un titolo cambia anche itemCount (MY_LISTS), il contenuto
  // mostrato da una ListDetailScreen già aperta sulla stessa lista (LIST_MEDIA), e
  // listCount sulla card altrove (griglia, dettaglio) — queste mutation restituiscono
  // List, non MediaSummary, quindi niente normalizzazione automatica a salvarci.
  const itemRefetchQueries = [
    ...refetchQueries,
    "ListMedia",
    "DiscoverMedia",
    "SearchMulti",
    "FavoriteMedia",
    "MediaDetails",
  ];

  const [createListMutation] = useMutation(CREATE_LIST, { refetchQueries });
  const [deleteListMutation] = useMutation(DELETE_LIST, { refetchQueries });
  const [setListPrivateMutation] = useMutation(SET_LIST_PRIVATE);
  const [addItemMutation] = useMutation(ADD_ITEM_TO_LIST, { refetchQueries: itemRefetchQueries });
  const [removeItemMutation] = useMutation(REMOVE_ITEM_FROM_LIST, { refetchQueries: itemRefetchQueries });

  return {
    lists: data?.myLists ?? [],
    loading,
    error,
    createList: (name: string) => createListMutation({ variables: { name } }),
    deleteList: (listId: string) => deleteListMutation({ variables: { listId } }),
    setListPrivate: (listId: string, isPrivate: boolean) => setListPrivateMutation({ variables: { listId, isPrivate } }),
    addItemToList: (listId: string, tmdbId: number, mediaType: MediaType) =>
      addItemMutation({ variables: { listId, tmdbId, mediaType } }),
    removeItemFromList: (listId: string, tmdbId: number, mediaType: MediaType) =>
      removeItemMutation({ variables: { listId, tmdbId, mediaType } }),
  };
}

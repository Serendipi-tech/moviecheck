import { useMutation, useQuery } from "@apollo/client/react";
import {
  ADD_ITEM_TO_LIST,
  CREATE_LIST,
  REMOVE_ITEM_FROM_LIST,
} from "../../gql_crud/list/mutations";
import { MY_LISTS, MY_LISTS_WITH_MEMBERSHIP } from "../../gql_crud/list/queries";
import type { ListMembershipSummary, MediaType } from "../../types/domain";

/** Liste con stato di appartenenza per un titolo, più le azioni della sheet "aggiungi a una lista". */
export function useAddToList(tmdbId: number, mediaType: MediaType) {
  const { data, loading } = useQuery<{ myLists: ListMembershipSummary[] }>(MY_LISTS_WITH_MEMBERSHIP, {
    variables: { tmdbId, mediaType },
  });
  // Le mutation qui restituiscono List, non MediaSummary: senza questi nomi, listCount
  // sulla card dietro la sheet (e sul dettaglio) resterebbe quello di quando la pagina
  // si è caricata, nessuna normalizzazione automatica a salvarci come per preferito/visto.
  const refetchQueries = [
    { query: MY_LISTS_WITH_MEMBERSHIP, variables: { tmdbId, mediaType } },
    { query: MY_LISTS },
    "ListMedia",
    "DiscoverMedia",
    "SearchMulti",
    "FavoriteMedia",
    "MediaDetails",
  ];

  const [addItemMutation] = useMutation(ADD_ITEM_TO_LIST, { refetchQueries });
  const [removeItemMutation] = useMutation(REMOVE_ITEM_FROM_LIST, { refetchQueries });
  const [createListMutation] = useMutation<{ createList: { id: string } }>(CREATE_LIST, {
    refetchQueries: [{ query: MY_LISTS }],
  });

  const toggleList = (listId: string, alreadyIn: boolean) => {
    const mutation = alreadyIn ? removeItemMutation : addItemMutation;
    return mutation({ variables: { listId, tmdbId, mediaType } });
  };

  // Creare una lista da qui significa anche volerci subito il titolo dentro: senza,
  // l'utente dovrebbe riaprire la sheet per spuntarla una seconda volta.
  const createListAndAdd = async (name: string) => {
    const result = await createListMutation({ variables: { name } });
    const newListId = result.data?.createList?.id;
    if (newListId) await addItemMutation({ variables: { listId: newListId, tmdbId, mediaType } });
  };

  return {
    lists: data?.myLists ?? [],
    loading,
    toggleList,
    createListAndAdd,
  };
}

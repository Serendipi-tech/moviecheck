import { useQuery } from "@apollo/client/react";
import { FRIEND_LISTS } from "../../gql_crud/list/queries";
import type { ListSummary } from "../../types/domain";

/** Liste pubbliche di un amico: il backend verifica da solo l'amicizia e la privacy. */
export function useFriendLists(userId: string) {
  const { data, loading, error } = useQuery<{ friendLists: Pick<ListSummary, "id" | "name" | "itemCount">[] }>(
    FRIEND_LISTS,
    { variables: { userId }, skip: !userId },
  );

  return {
    lists: data?.friendLists ?? [],
    loading,
    error,
  };
}

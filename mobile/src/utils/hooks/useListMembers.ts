import { useMutation } from "@apollo/client/react";
import { ADD_LIST_MEMBER, REMOVE_LIST_MEMBER } from "../../gql_crud/listMember/mutations";
import { MY_LISTS } from "../../gql_crud/list/queries";
import { useLists } from "./useLists";

/** Dati e azioni sui membri di una lista specifica: la selezione della lista corrente
 * (da myLists) e la derivazione di isOwner/owner/members vivono qui, non nel componente. */
export function useListMembers(listId: string) {
  const { lists } = useLists();
  const refetchQueries = [{ query: MY_LISTS }];

  const [addMemberMutation] = useMutation(ADD_LIST_MEMBER, { refetchQueries });
  const [removeMemberMutation] = useMutation(REMOVE_LIST_MEMBER, { refetchQueries });

  const list = lists.find((item) => item.id === listId);

  const addMember = (username: string) => addMemberMutation({ variables: { listId, username } });
  const removeMember = (userId: string) => removeMemberMutation({ variables: { listId, userId } });

  return {
    list,
    isOwner: list?.isOwner ?? false,
    owner: list?.owner,
    members: list?.members ?? [],
    addMember,
    removeMember,
  };
}

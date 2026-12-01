import { useMutation, useQuery } from "@apollo/client/react";
import { SEND_FRIEND_REQUEST, RESPOND_TO_FRIEND_REQUEST } from "../../gql_crud/friendship/mutations";
import { MY_FRIENDS, PENDING_FRIEND_REQUESTS } from "../../gql_crud/friendship/queries";
import type { PublicUser } from "../../types/domain";

/** Richiesta di amicizia in attesa, con chi l'ha mandata (§2 del contratto). */
export type FriendRequest = {
  id: string;
  status: string;
  requester: PublicUser;
};

export function useFriends() {
  const { data: friendsData, loading: friendsLoading, error: friendsError } = useQuery<{
    myFriends: PublicUser[];
  }>(MY_FRIENDS);
  const {
    data: requestsData,
    loading: requestsLoading,
    error: requestsError,
  } = useQuery<{ pendingFriendRequests: FriendRequest[] }>(PENDING_FRIEND_REQUESTS);

  // Accettare/rifiutare una richiesta cambia sia la lista richieste sia, se accettata, gli amici.
  const refetchQueries = [{ query: MY_FRIENDS }, { query: PENDING_FRIEND_REQUESTS }];

  const [sendFriendRequestMutation] = useMutation(SEND_FRIEND_REQUEST, { refetchQueries });
  const [respondToFriendRequestMutation] = useMutation(RESPOND_TO_FRIEND_REQUEST, { refetchQueries });

  return {
    friends: friendsData?.myFriends ?? [],
    pendingRequests: requestsData?.pendingFriendRequests ?? [],
    loading: friendsLoading || requestsLoading,
    error: friendsError ?? requestsError,
    sendFriendRequest: (username: string) => sendFriendRequestMutation({ variables: { username } }),
    respondToFriendRequest: (friendshipId: string, accept: boolean) =>
      respondToFriendRequestMutation({ variables: { friendshipId, accept } }),
  };
}

import { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { LOGIN, SET_AVATAR, SET_PREFERRED_WATCH_PROVIDERS, SIGNUP } from "../../gql_crud/user/mutations";
import { ME } from "../../gql_crud/user/queries";
import { AUTH_TOKEN_KEY } from "../apolloClient";
import { deleteToken, getToken, setToken } from "../tokenStorage";
import type { AuthPayload, AvatarId, User } from "../../types/domain";

export function useAuth() {
  const [checkingToken, setCheckingToken] = useState(true);
  const [hasToken, setHasToken] = useState(false);
  const [loginMutation] = useMutation<{ login: AuthPayload }>(LOGIN);
  const [signupMutation] = useMutation<{ signup: AuthPayload }>(SIGNUP);
  const [setAvatarMutation] = useMutation(SET_AVATAR);
  const [setPreferredWatchProvidersMutation] = useMutation(SET_PREFERRED_WATCH_PROVIDERS);
  const { data, refetch } = useQuery<{ me: User }>(ME, { skip: !hasToken });

  useEffect(() => {
    getToken(AUTH_TOKEN_KEY).then((token) => {
      setHasToken(!!token);
      setCheckingToken(false);
    });
  }, []);

  const persistSession = useCallback(async (token: string) => {
    await setToken(AUTH_TOKEN_KEY, token);
    setHasToken(true);
    await refetch();
  }, [refetch]);

  const login = useCallback(async (email: string, password: string) => {
    const { data: result } = await loginMutation({ variables: { email, password } });
    if (!result) throw new Error("Login senza risposta dal server");
    await persistSession(result.login.token);
  }, [loginMutation, persistSession]);

  const signup = useCallback(async (email: string, username: string, password: string, displayName?: string) => {
    const { data: result } = await signupMutation({ variables: { email, username, password, displayName } });
    if (!result) throw new Error("Registrazione senza risposta dal server");
    await persistSession(result.signup.token);
  }, [signupMutation, persistSession]);

  const logout = useCallback(async () => {
    await deleteToken(AUTH_TOKEN_KEY);
    setHasToken(false);
  }, []);

  // User ha un id: la normalizzazione di Apollo aggiorna da sola la cache di "me"
  // dopo la mutation, senza bisogno di un refetch esplicito.
  const setAvatar = useCallback(
    (avatarId: AvatarId) => setAvatarMutation({ variables: { avatarId } }),
    [setAvatarMutation],
  );

  const setPreferredWatchProviders = useCallback(
    (watchProviderIds: number[]) => setPreferredWatchProvidersMutation({ variables: { watchProviderIds } }),
    [setPreferredWatchProvidersMutation],
  );

  return {
    isAuthenticated: hasToken,
    isLoading: checkingToken,
    user: data?.me ?? null,
    login,
    signup,
    logout,
    setAvatar,
    setPreferredWatchProviders,
  };
}

import { ApolloClient, InMemoryCache, createHttpLink } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { GRAPHQL_URL } from "./generic_function";
import { getToken } from "./tokenStorage";

export const AUTH_TOKEN_KEY = "moviecheck_auth_token";

const httpLink = createHttpLink({ uri: GRAPHQL_URL });

// Il token va letto ad ogni richiesta: può cambiare dopo login/logout
const authLink = setContext(async (_, { headers }) => {
  const token = await getToken(AUTH_TOKEN_KEY);
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

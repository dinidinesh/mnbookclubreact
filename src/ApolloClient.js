
import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink } from '@apollo/client';
import { setContext } from "@apollo/client/link/context";

const httpLink = createHttpLink({
  uri: process.env.REACT_APP_GRAPHQL_URI,
  //credentials: 'include', // ✅ required for CORS with credentials
  headers: {
    'Content-Type': 'application/json',
  },
});

const authLink = setContext((_, { headers }) => {
  // Prefer localStorage; if not present, check sessionStorage
  const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
  return {
    headers: {
      ...headers,
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
});


const client = new ApolloClient({
  //uri: process.env.REACT_APP_GRAPHQL_URI,
  link: httpLink,
  cache: new InMemoryCache(),
});

function ApolloProviderWrapper({ children }) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

export default ApolloProviderWrapper;

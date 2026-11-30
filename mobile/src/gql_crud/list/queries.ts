import { gql } from "@apollo/client";

export const MY_LISTS = gql`
  query MyLists {
    myLists {
      id
      name
      itemCount
    }
  }
`;

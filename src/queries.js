import { gql } from '@apollo/client';

export const GET_BOOKS = gql`
  # Welcome to Altair GraphQL Client.
# You can send your request using CmdOrCtrl + Enter.

# Enter your graphQL query here.

{
  getBooks {
    bookId
    bookName
    bookDescription
    authorName
    owner {
      memberId
      memberName
      email
      city
    }
    borrower {
      memberId
      memberName
      email
      city
    }
    holdingMember {
      memberName
      email
      city
    }
  }
}
`;

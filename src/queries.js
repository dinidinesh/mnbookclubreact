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
    activeLoan {
      receiver {
        memberId
        memberName
      }
      holder {
        memberId
        memberName
      }
      status
    }
  }
}
`;

export const REQUEST_BORROW = gql`
  mutation RequestBorrow($bookId: ID!, $requesterId: ID!) {
    requestBorrow(bookId: $bookId, requesterId: $requesterId) {
      loanId
      status
      requester { memberId memberName }
    }
  }
`;

export const SEARCH_BOOKS = gql`
  query SearchBooks($q: String, $offset: Int, $limit: Int) {
    searchBooks(q: $q, offset: $offset, limit: $limit) {
      bookId
      bookName
      authorName
      bookDescription
      owner { memberId memberName }
      holdingMember { memberId memberName }
      borrower { memberId memberName }
    }
  }
`;

export const GET_EBOOKS = gql`
  query GetEbooks {
    getEbooks {
      ebookId
      fileName
      fileSize
      downloadUrl
    }
  }
`;


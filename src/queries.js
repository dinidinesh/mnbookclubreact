import { gql } from '@apollo/client';

export const GET_BOOKS = gql`
  query GetBooks {
    getBooks {
      book_id
      book_name
      book_descr
      author_name
      owner {
        member_id
        member_name
        member_city
      }
      borrower {
        member_id
        member_name
        member_city
      }
      holding_member {
        member_id
        member_name
        member_city
      }
    }
  }
`;

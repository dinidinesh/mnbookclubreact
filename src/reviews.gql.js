// src/graphql/reviews.gql.js
import { gql } from "@apollo/client";

export const GET_REVIEW_STATS = gql`
  query GetReviewStats($bookId: ID!) {
    reviewStats(bookId: $bookId) {
      count
      averageRating
    }
  }
`;

export const GET_REVIEWS_BY_BOOK = gql`
  query ReviewsByBook($bookId: ID!, $approvedOnly: Boolean) {
    reviewsByBook(bookId: $bookId, approvedOnly: $approvedOnly) {
      reviewId
      member{
        memberId
        memberName
      }
      rating
      content
      createdAt
      approved
    }
  }
`;

export const CREATE_REVIEW = gql`
  mutation CreateReview($input: CreateReviewInput!) {
    createReview(input: $input) {
      reviewId
      approved
    }
  }
`;

export const GET_BOOK_TITLE = gql`
  query GetBookTitle($bookId: ID!) {
    getBook(bookId: $bookId) {
      bookName
    }
  }
`;

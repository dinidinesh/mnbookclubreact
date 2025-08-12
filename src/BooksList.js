import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { GET_BOOKS } from './queries';
import './BooksList.css';

function BooksList() {
  const { loading, error, data } = useQuery(GET_BOOKS);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
      <div>


          <h1>Books List</h1>
          {/* Books Grid */}
          <div className="books-grid">
              {data.getBooks.map((book) => (
                  <div key={book.bookId} className="book-card">

                      <h3>{book.bookName}</h3>
                      <img src={`${book.bookId}.jpg`} alt="Book" className="book-image"/>
                      {/* <p><strong>Description:</strong> {book.book_descr}</p> */}
                      <p><strong>Author:</strong> {book.authorName}</p>
                      <p><strong>Owner:</strong> {book.owner ? book.owner.memberName : 'No owner'}</p>

                      {/* Borrower or Holding Member */}

                      <p><strong>{book.borrower ? 'Borrower:' : 'Holding Member:'}</strong>
                          {book.borrower
                              ? book.borrower.memberName
                              : book.holdingMember?.memberName || 'No holder'}
                      </p>

                  </div>
              ))}
          </div>
      </div>
  );
}

export default BooksList;

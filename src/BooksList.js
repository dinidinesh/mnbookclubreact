import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_BOOKS } from './queries';
import './BooksList.css';

function BooksList() {
  const { loading, error, data } = useQuery(GET_BOOKS);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
         {/* Banner Image */}
      <img src="banner.jpg" alt="Banner" className="banner-image"/>

      <h1>Books List</h1>
      {/* Books Grid */}
      <div className="books-grid">
        {data.getBooks.map((book) => (
          <div key={book.book_id} className="book-card">
            
            <h3>{book.book_name}</h3>
            <img src={`${book.book_id}.jpg`} alt="Book" className="book-image"/>
            {/* <p><strong>Description:</strong> {book.book_descr}</p> */}
            <p><strong>Author:</strong> {book.author_name}</p>
            <p><strong>Owner:</strong> {book.owner ? book.owner.member_name : 'No owner'}</p>
           
            {/* Borrower or Holding Member */}
            
            <p><strong>{book.borrower ? 'Borrower:' : 'Holding Member:'}</strong>{book.borrower ? book.borrower.member_name : book.holding_member.member_name}</p>
            
          </div>
        ))}
      </div>
    </div>
  );
}

export default BooksList;

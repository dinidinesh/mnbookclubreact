import React, { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BOOKS } from './queries';
import './BooksList.css';

function Modal({ book, onClose }) {
    // Close on Esc
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    // Lock background scroll while modal is open (and prevent layout shift)
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        const originalPaddingRight = document.body.style.paddingRight;

        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
        };
    }, []);

    // Prefer whatever your API actually returns; include fallbacks
    const description =
        book.bookDescription ??
        book.book_descr ??
        book.bookDescr ??
        book.description ??
        'No description available.';

    const title = book.bookName ?? book.book_name ?? 'Book';

    return (
        <div
            className="modal-overlay"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-title"
            aria-describedby="book-desc"
        >
            <div
                className="modal"
                onClick={(e) => e.stopPropagation()}
                role="document"
            >
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    &times;
                </button>

                <h2 id="book-title" className="modal-title">{title}</h2>

                {/* Fixed-height scrollable area */}
                <div className="modal-body" id="book-desc">
                    <p className="modal-desc">{description}</p>
                </div>
            </div>
        </div>
    );
}

function BooksList() {
    const { loading, error, data } = useQuery(GET_BOOKS);
    const [selected, setSelected] = useState(null);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <div>
            <h1>Books List</h1>

            <div className="books-grid">
                {data.getBooks.map((book) => (
                    <div
                        key={book.bookId}
                        className="book-card clickable"
                        onClick={() => setSelected(book)}
                    >
                        <h3>{book.bookName}</h3>
                        <img
                            src={`${book.bookId}.jpg`}
                            alt={book.bookName || 'Book'}
                            className="book-image"
                        />
                        <p><strong>Author:</strong> {book.authorName}</p>
                        <p><strong>Owner:</strong> {book.owner ? book.owner.memberName : 'No owner'}</p>
                        <p>
                            <strong>{book.borrower ? 'Borrower:' : 'Holding Member:'}</strong>{' '}
                            {book.borrower
                                ? book.borrower.memberName
                                : book.holdingMember?.memberName || 'Unknown'}
                        </p>
                    </div>
                ))}
            </div>

            {selected && <Modal book={selected} onClose={() => setSelected(null)} />}
        </div>
    );
}

export default BooksList;

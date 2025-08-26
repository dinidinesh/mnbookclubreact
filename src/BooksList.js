import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import  useAuth from './hooks/useAuth';

import { useQuery } from '@apollo/client';
import { GET_BOOKS } from './queries';
import './BooksList.css';

// Renders an <img> only if it successfully loads; otherwise renders nothing
function ImageOrNull({ src, alt = '', ...props }) {
    const [show, setShow] = useState(true);
    if (!show) return null;
    return (
        <img
            src={src}
            alt={alt}               // keep empty alt to avoid duplicate text when missing
            onError={() => setShow(false)}
            loading="lazy"
            decoding="async"
            aria-hidden={alt === '' ? 'true' : undefined}
            {...props}
        />
    );
}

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
        if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.style.paddingRight = originalPaddingRight;
        };
    }, []);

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
            <div className="modal" onClick={(e) => e.stopPropagation()} role="document">
                <button className="modal-close" onClick={onClose} aria-label="Close">
                    &times;
                </button>
                <h2 id="book-title" className="modal-title">{title}</h2>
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
    const navigate = useNavigate();
    const auth = useAuth?.() ?? {};
    const isAuthed = !!auth.isAuthenticated || !!auth.user;
    const isAdmin = (typeof auth.hasRole === 'function' && auth.hasRole('ADMIN')) || (auth.user?.role && String(auth.user.role).toUpperCase().includes('ADMIN'));
    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <div>

            <div className="books-grid compact">
                {data.getBooks.map((book) => (
                    <div
                        key={book.bookId}
                        className="book-card clickable"
                        onClick={() => setSelected(book)}
                    >
                        {/* Title shows once, above the image area */}
                        <h3>{book.bookName}</h3>
                        <p><strong>Book ID:</strong>  {book.bookId}</p>
                        {/* If the image 404s or fails, it disappears completely */}
                        <div className="book-cover">
                            <ImageOrNull
                                src={`${book.bookId}.jpg`}
                                alt=""                 // empty alt prevents duplicate text when missing
                                className="book-image"
                            />
                        </div>

                            <p><strong>Author:</strong> {book.authorName}</p>
                            <p><strong>Owner:</strong> {book.owner ? book.owner.memberName : 'Donated'}</p>
                            <p>
                                <strong>{book.borrower ? 'Borrower:' : 'Holding Member:'}</strong>{' '}
                                {book.borrower
                                    ? book.borrower.memberName
                                    : book.holdingMember?.memberName || 'Unknown'}
                            </p>
                            {isAuthed && isAdmin && (
                                <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        className="btn btn-edit"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/books/${book.bookId}/edit`, {state: {book}});
                                        }}
                                    >
                                        Edit
                                    </button>
                                </div>
                            )}
                        </div>
                        ))}
                    </div>

                {selected && <Modal book={selected} onClose={() => setSelected(null)} />}
        </div>
    );
}

export default BooksList;

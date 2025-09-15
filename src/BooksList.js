import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import { useQuery } from '@apollo/client';
import { GET_BOOKS} from './queries';
import './BooksList.css';

function ImageOrNull({ src, alt = '', ...props }) {
    const [show, setShow] = useState(true);
    if (!show) return null;
    return (
        <img
            src={src}
            alt={alt}
            onError={() => setShow(false)}
            loading="lazy"
            decoding="async"
            aria-hidden={alt === '' ? 'true' : undefined}
            {...props}
        />
    );
}
const COVERS_BASE = "https://mnbookclub-images.s3.us-east-1.amazonaws.com";
const imageUrl = (bookId) => `${COVERS_BASE}/${bookId}.jpg`;


function Modal({ book, onClose }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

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
    const isBorrowed = (book) => !!book.activeLoan?.receiver;


    const isAdmin = (typeof auth.hasRole === 'function' && auth.hasRole('ADMIN')) || (auth.user?.role && String(auth.user.role).toUpperCase().includes('ADMIN'));
    const canBorrow = (book) => isAuthed && !isBorrowed(book) && !isAdmin && book.activeLoan?.status !== 'REQUESTED';
    const amBorrower = (book) => {
        const me = auth.user?.memberId?.toString?.();

        const borrowerId = book.activeLoan?.receiver?.memberId?.toString?.();

         return isAuthed && !isAdmin && me && borrowerId === me;// your current file uses 'receiver' as borrower label
    };


    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <div>
             {/* Info banner: sits below the logo and above the book list */}
            <div
                    className="form-card"
                 style={{
                 margin: "0 0 12px 0",
                          padding: "10px 12px",
                          display: "flex",
                          alignItems: "center",
                          gap: 12
                }}
                 >

                 <Link className="btn btn-primary" to="/how-to-borrow-return">Borrowing 101</Link>

             </div>

        <div className="books-grid compact">
            {data.getBooks.map((book) => {
                const borrower = book.activeLoan?.receiver?.memberName || null;
                const holdingMember = book.activeLoan?.holder?.memberName || null;
                return (
                    <div
                        key={book.bookId}
                        className="book-card clickable"
                        onClick={() => setSelected(book)}
                    >
                    <h3>{book.bookName}</h3>
                            <p><strong>Book ID:</strong>  {book.bookId}</p>
                            <div className="book-cover">
                                <ImageOrNull
                                    src={imageUrl(book.bookId)}
                                    alt=""
                                    className="book-image"
                                />
                            </div>
                            <p><strong>Author:</strong> {book.authorName}</p>
                            <p><strong>Owner:</strong> {book.owner ? book.owner.memberName : 'Donated'}</p>
                            {borrower && (
                                <p>
                                    <strong>Borrower:</strong> {borrower}
                                </p>
                            )}
                            {holdingMember && !borrower && (
                                <p>
                                    <strong>Holding Member:</strong> {holdingMember || 'Unknown'}
                                </p>
                            )}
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
                            {canBorrow(book) && (
                                <div className="card-actions" onClick={(e) => e.stopPropagation()}>

                                    <button
                                        className="btn btn-primary"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/books/${book.bookId}/borrow`, { state: { book } });
                                        }}
                                    >
                                        Borrow
                                    </button>
                                </div>
                            )}
                            {/* Return button only for the borrower */}

                            {amBorrower(book) && (
                                <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                                    <button
                                        className="btn btn-primary"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/books/${book.bookId}/return`, { state: { book } });
                                        }}
                                    >
                                        Return
                                    </button>
                                </div>
                            )}

                        </div>
                    );
                })}
            </div>
            {selected && <Modal book={selected} onClose={() => setSelected(null)} />}
        </div>
    );
}

export default BooksList;
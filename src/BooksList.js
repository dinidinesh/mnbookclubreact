import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import { useQuery, gql } from '@apollo/client';
import { GET_BOOKS } from './queries';
import './BooksList.css';
import Sanscript from '@sanskrit-coders/sanscript';

function ImageOrNull({ src, alt = '', onHide, ...props }) {
    const [show, setShow] = useState(true);
    if (!show) return null;
    return (
        <img
            src={src}
            alt={alt}
            onError={() => {
                setShow(false);
                onHide && onHide();
            }}
            loading="lazy"
            decoding="async"
            aria-hidden={alt === '' ? 'true' : undefined}
            {...props}
        />
    );
}

const COVERS_BASE = "https://mnbookclub-images.s3.us-east-1.amazonaws.com";
const imageUrl = (bookId) => `${COVERS_BASE}/${bookId}.jpg`;

// Reviews badge
const GET_REVIEW_STATS = gql`
  query GetReviewStats($bookId: ID!) {
    reviewStats(bookId: $bookId) {
      count
      averageRating
    }
  }
`;

// ----------------- helpers -----------------
function norm(s) {
    return (s ?? '')
        .toString()
        .toLowerCase()
        .normalize('NFKD')
        // strip common combining marks (works across modern bundlers)
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

// Kannada → Latin (IAST) for matching English input
function knToLatin(s) {
    try {
        return Sanscript.t(String(s || ''), 'kannada', 'iast') || '';
    } catch {
        return '';
    }
}

// Debounce so we don’t filter on every keystroke frame
function useDebounced(value, delay = 200) {
    const [v, setV] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setV(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return v;
}

// ----------------- modal -----------------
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

// ----------------- inline search -----------------
function SearchInput({ value, onChange }) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={30}
            placeholder="Search by Book ID, Title (EN/ಕನ್ನಡ), or Author (EN/ಕನ್ನಡ)…"
            aria-label="Search books"
            style={{
                flex: "0 0 260px",
                minWidth: 220,
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #ccc",
                outline: "none"
            }}
        />
    );
}

// ----------------- card -----------------
function BookCard({ book, isAuthed, isAdmin, navigate, setSelected, auth }) {
    const [hasCover, setHasCover] = useState(true);
    const borrower = book.activeLoan?.receiver?.memberName || null;
    const holdingMember = book.activeLoan?.holder?.memberName || null;

    const isBorrowed = !!book.activeLoan?.receiver;
    const canBorrow = isAuthed && !isBorrowed && !isAdmin && book.activeLoan?.status !== 'REQUESTED';
    const amBorrower = (() => {
        const me = auth.user?.memberId?.toString?.();
        const borrowerId = book.activeLoan?.receiver?.memberId?.toString?.();
        return isAuthed && !isAdmin && me && borrowerId === me;
    })();

    function ReviewBadgeInline({ bookId }) {
        const { data, loading } = useQuery(GET_REVIEW_STATS, { variables: { bookId } });
        const count = data?.reviewStats?.count ?? 0;
        const avg = data?.reviewStats?.averageRating ?? 0;
        const hasReviews = count > 0;

        const to = hasReviews ? `/books/${bookId}/reviews` : `/books/${bookId}/reviews/new`;
        const label = hasReviews ? `Reviews (${count}) • ★${avg.toFixed(1)}` : 'Write review';

        return (
            <Link
                to={to}
                className="reviews-link as-button"
                onClick={(e) => e.stopPropagation()}
                aria-label={
                    loading
                        ? 'Loading reviews'
                        : hasReviews
                            ? `See ${count} reviews, average rating ${avg.toFixed(1)} stars`
                            : 'Write the first review'
                }
            >
                {loading ? 'Reviews…' : label}
            </Link>
        );
    }

    return (
        <div
            className={`book-card clickable ${hasCover ? '' : 'no-cover'}`}
            onClick={() => setSelected(book)}
        >
            <div className="book-card__grid">
                <div className="book-card__cover">
                    <ImageOrNull
                        src={imageUrl(book.bookId)}
                        alt=""
                        className="book-image"
                        onHide={() => setHasCover(false)}
                    />
                </div>

                <div className="book-card__body">
                    <div className="book-card__id">#{book.bookId}</div>

                    <div className="book-card__meta1" title={book.bookName}>
                        {book.bookName}
                    </div>

                    <div className="book-card__meta">
                        <span className="book-card__author">{book.authorName}</span>
                    </div>

                    {(borrower || (!borrower && holdingMember)) && (
                        <div className="book-card__status">
                            {borrower ? (
                                <span className="pill pill--borrowed">Borrower: {borrower}</span>
                            ) : (
                                <span className="pill">Holding: {holdingMember || "Unknown"}</span>
                            )}
                        </div>
                    )}

                    <div className="book-card__actions" onClick={(e) => e.stopPropagation()}>
                        <ReviewBadgeInline bookId={book.bookId} />

                        {isAuthed && isAdmin && (
                            <button
                                className="btn btn-ghost btn-sm action-primary"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/books/${book.bookId}/edit`, { state: { book } });
                                }}
                            >
                                Edit
                            </button>
                        )}

                        {canBorrow && (
                            <button
                                className="btn btn-primary btn-sm action-primary"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/books/${book.bookId}/borrow`, { state: { book } });
                                }}
                            >
                                Borrow
                            </button>
                        )}

                        {amBorrower && (
                            <button
                                className="btn btn-primary btn-sm action-primary"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/books/${book.bookId}/return`, { state: { book } });
                                }}
                            >
                                Return
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ----------------- page -----------------
export default function BooksList() {
    // hooks
    const auth = useAuth();
    const isAuthed = !!(auth?.isAuthenticated || auth?.user);
    const isAdmin =
        (typeof auth?.hasRole === 'function' && auth.hasRole('ADMIN')) ||
        (auth?.user?.role && String(auth.user.role).toUpperCase().includes('ADMIN'));

    const { loading, error, data } = useQuery(GET_BOOKS);
    const navigate = useNavigate();

    // search state (pure client-side)
    const [query, setQuery] = useState('');
    const debounced = useDebounced(query, 200);

    // Precompute Latin “shadow” fields once per dataset
    const allBooks = data?.getBooks ?? [];
    const booksWithLatin = useMemo(() => {
        return allBooks.map((b) => ({
            ...b,
            __latin: {
                bookNameLatin: norm(knToLatin(b.bookName)),
                authorNameLatin: norm(knToLatin(b.authorName)),
            },
        }));
    }, [allBooks]);

    // Final filtered list
    const booksToRender = useMemo(() => {
        const q = norm(debounced);
        if (!q) return booksWithLatin;

        return booksWithLatin.filter((b) => {
            const id = norm(b.bookId);
            const titleKn = norm(b.bookName);
            const authorKn = norm(b.authorName);
            const titleLat = b.__latin.bookNameLatin;
            const authorLat = b.__latin.authorNameLatin;
            return (
                id.includes(q) ||
                titleKn.includes(q) ||
                authorKn.includes(q) ||
                titleLat.includes(q) ||
                authorLat.includes(q)
            );
        });
    }, [booksWithLatin, debounced]);

    const [selected, setSelected] = useState(null);

    if (loading) return <p>Loading...</p>;
    if (error)   return <p>Error: {error.message}</p>;

    return (
        <div>
            {/* Single toolbar: Borrowing 101 + Search inline */}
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


                {/* expands to fill remaining space */}
                <SearchInput value={query} onChange={setQuery} />

                <Link className="btn btn-primary" to="/how-to-borrow-return">
                    Borrowing 101
                </Link>
            </div>

            <div className="books-grid compact">
                {booksToRender.map((book) => (
                    <BookCard
                        key={book.bookId}
                        book={book}
                        isAuthed={isAuthed}
                        isAdmin={isAdmin}
                        navigate={navigate}
                        setSelected={setSelected}
                        auth={auth}
                    />
                ))}
            </div>

            {selected && <Modal book={selected} onClose={() => setSelected(null)} />}
        </div>
    );
}

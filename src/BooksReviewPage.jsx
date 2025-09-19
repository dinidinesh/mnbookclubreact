// src/pages/BookReviewsPage.jsx
import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@apollo/client";
import { GET_REVIEWS_BY_BOOK, GET_REVIEW_STATS, GET_BOOK_TITLE } from "./reviews.gql";
import "./ReviewsPage.css"; // <-- added: styles only

function Stars({ value }) {
    return <span>{value ? "★".repeat(value) + "☆".repeat(5 - value) : "—"}</span>;
}

export default function BookReviewsPage() {
    const { bookId } = useParams();

    const { data: stats } = useQuery(GET_REVIEW_STATS, { variables: { bookId } });
    const { data: bookData } = useQuery(GET_BOOK_TITLE, { variables: { bookId } });
    const { data, loading } = useQuery(GET_REVIEWS_BY_BOOK, {
        variables: { bookId, approvedOnly: true }
    });

    if (loading) return <div className="rvp-page"><div className="rvp-card">Loading reviews…</div></div>;
    //Print the data to console for debugging

    console.log("Book data:", bookData);
    const bookName =
        bookData?.getBook?.bookName ??
        `#${bookId}`;

    const reviews = data?.reviewsByBook ?? [];
    const count = stats?.reviewStats?.count ?? 0;
    const avg = stats?.reviewStats?.averageRating ?? 0;
    const hasReviews = reviews.length > 0;

    return (
        <div className="rvp-page">
            <div className="rvp-card">
                {/* header */}
                <div className="rvp-head">
                    <h1 className="rvp-title">Reviews <span className="rvp-book">— {bookName}</span></h1>
                    <div className="rvp-right">
                        <Link className="rvp-btn rvp-btn--primary" to={`/books/${bookId}/reviews/new`}>
                            Write review
                        </Link>
                    </div>
                </div>
                {/* Summary just below the heading */}
                <div className="rvp-summary">
                    {hasReviews ? (
                        <>
                            <strong>{count}</strong> review{count > 1 ? "s" : ""} •{" "}
                            <strong>★ {avg.toFixed(1)}</strong> average
                        </>
                    ) : (
                        <>No reviews yet</>
                    )}
                </div>

                {/* list */}
                {hasReviews ? (
                    <div className="rvp-list">
                        {reviews.map((r) => (
                            <article key={r.reviewId} className="rvp-review">
                                <header className="rvp-review__meta">
                                    <span className="rvp-author">
                                        {r.member?.memberName || "Anonymous"}
                                    </span>
                                    <span> wrote on </span>
                                    <time className="rvp-date">
                                        {new Date(r.createdAt).toLocaleDateString()}
                                    </time>
                                </header>

                                <div
                                    className="rvp-review__body"
                                    style={{
                                        fontFamily:
                                            "system-ui, -apple-system, 'Noto Sans Kannada', 'Tunga', 'Mallige', Arial, sans-serif",
                                    }}
                                    lang="kn"
                                    dir="auto"
                                >
                                    {r.content}
                                </div>

                                {/* rating BELOW the review text */}
                                {r.rating != null && (
                                    <div className="rvp-review__rating">
                                        <Stars value={r.rating} />
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rvp-empty">
                        <p>Be the first to share your thoughts.</p>
                        <Link to={`/books/${bookId}/reviews/new`} className="rvp-btn rvp-btn--primary">
                            Write review
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

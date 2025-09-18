// src/pages/WriteReviewPage.jsx
import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useMutation } from "@apollo/client";
// Adjust these two import paths if your project structure differs:
import { CREATE_REVIEW } from "./reviews.gql";
import StarRating from "./StarRating";
import useAuth from "./hooks/useAuth";

import "./WriteReviewPage.css"; // <-- new CSS

export default function WriteReviewPage() {
    const { user, isAuthenticated } = useAuth();

    const userId = user?.memberId ?? user?.id ?? user?.userId ?? null;

    const auth = useAuth?.() ?? {};
    console.log(useAuth())

    const isAuthed = !!auth.isAuthenticated || !!auth.user;
    const { bookId } = useParams();
    const nav = useNavigate();

    const [content, setContent] = useState("");
    const [rating, setRating] = useState(null);
    const [createReview, { loading, error }] = useMutation(CREATE_REVIEW);

    if (!isAuthed) {
        return (
            <div className="wrp-page">
                <div className="wrp-card">
                    <div className="wrp-head">
                        <div className="wrp-title">Write a review</div>
                        <div className="wrp-badge">#{bookId}</div>
                    </div>
                    <p className="wrp-muted">You must be logged in to write a review.</p>
                    <div className="wrp-actions">
                        <Link to={`/books/${bookId}/reviews`} className="wrp-link">
                            Back to reviews
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const canSubmit = content.trim().length > 0;

    const onSubmit = async (e) => {
        e.preventDefault();
        // Keep it simple: backend should read the user from auth
        const input = { bookId, userId, content, rating };
        await createReview({ variables: { input } });
        alert("Thanks! Your review was submitted and is pending approval.");
        nav(`/books/${bookId}/reviews`);
    };

    return (
        <div className="wrp-page">
            <div className="wrp-card">
                <div className="wrp-head">
                    <div className="wrp-title">Write a review</div>
                    <div className="wrp-badge">#{bookId}</div>
                </div>

                <form onSubmit={onSubmit} noValidate>
                    <label className="wrp-label" htmlFor="wrp-textarea">
                        Your review
                    </label>
                    <textarea
                        id="wrp-textarea"
                        required
                        rows={8}
                        className="wrp-textarea"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Share your thoughts (English or ಕನ್ನಡ)…"
                        lang="kn"
                        dir="auto"
                    />

                    {/* Star rating BELOW the review */}
                    <div className="wrp-rating">
                        <div className="wrp-label-row">
                            <label className="wrp-label" htmlFor="wrp-rating">
                                Rating (optional)
                            </label>
                            {rating ? (
                                <span className="wrp-muted">You selected ★{rating}</span>
                            ) : null}
                        </div>
                        <div id="wrp-rating">
                            <StarRating value={rating} onChange={setRating} allowHalf />
                        </div>
                    </div>

                    {error && <div className="wrp-error">{error.message}</div>}

                    <div className="wrp-actions">
                        <button
                            type="submit"
                            className={`wrp-btn wrp-btn--primary${!canSubmit || loading ? " wrp-btn--disabled" : ""}`}
                            disabled={!canSubmit || loading}
                        >
                            {loading ? "Submitting…" : "Submit"}
                        </button>
                        <Link to={`/books/${bookId}/reviews`} className="wrp-link">
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

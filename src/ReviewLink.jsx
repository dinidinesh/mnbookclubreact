// src/components/ReviewLink.jsx
import React from "react";
import { useQuery } from "@apollo/client";
import { Link } from "react-router-dom";
import { GET_REVIEW_STATS } from "../graphql/reviews.gql";
import  useAuth  from "./hooks/useAuth"; // keep your existing hook shape
import "./ReviewLink.css";

export default function ReviewLink({ bookId }) {
    const { isAuthenticated } = useAuth();
    const { data, loading } = useQuery(GET_REVIEW_STATS, { variables: { bookId }});
    const count = data?.reviewStats?.count ?? 0;
    const avg   = data?.reviewStats?.averageRating ?? 0;
    const hasReviews = count > 0;

    if (!isAuthenticated) return null;

    return (
        <div className="rl-wrap">
            <Link
                to={`/books/${bookId}/reviews/new`}
                className="rl-btn rl-btn--primary"
                onClick={(e) => e.stopPropagation()}
            >
                Write review
            </Link>

            {hasReviews ? (
                <Link
                    to={`/books/${bookId}/reviews`}
                    className="rl-link"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`See ${count} reviews, average rating ${avg.toFixed(1)} stars`}
                >
                    {loading ? "Reviews…" : `Reviews (${count}) • ★${avg.toFixed(1)}`}
                </Link>
            ) : (
                <span className="rl-empty">No reviews yet</span>
            )}
        </div>
    );
}

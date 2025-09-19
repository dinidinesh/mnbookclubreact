import React, { useEffect, useMemo, useState } from "react";
import { useLazyQuery } from "@apollo/client";
import { SEARCH_BOOKS } from "../graphql/queries";

function useDebouncedValue(value, delay = 300) {
    const [v, setV] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setV(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return v;
}

export default function BookSearch({ pageSize = 20, onResults }) {
    const [text, setText] = useState("");
    const debounced = useDebouncedValue(text, 300);

    const [runSearch, { data, loading, error }] = useLazyQuery(SEARCH_BOOKS, {
        fetchPolicy: "network-only",
    });

    // Run search when the debounced text changes
    useEffect(() => {
        runSearch({ variables: { q: debounced, offset: 0, limit: pageSize } });
    }, [debounced, pageSize, runSearch]);

    // Bubble results to parent (optional)
    useEffect(() => {
        if (onResults && data?.searchBooks) {
            onResults(data.searchBooks);
        }
    }, [data, onResults]);

    const results = data?.searchBooks ?? [];

    return (
        <div className="book-search" style={{ marginBottom: 16 }}>
            <input
                type="text"
                placeholder="Search by Book ID, Title, or Author..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid #ccc",
                    outline: "none",
                }}
            />

            {loading && <div style={{ marginTop: 8 }}>Searching…</div>}
            {error && (
                <div style={{ marginTop: 8, color: "#b00020" }}>
                    Error: {error.message}
                </div>
            )}

            {/* Optional: inline results preview; remove if you render elsewhere */}
            {text && results.length > 0 && (
                <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>
                        {results.length} match{results.length !== 1 ? "es" : ""}
                    </div>
                </div>
            )}
        </div>
    );
}

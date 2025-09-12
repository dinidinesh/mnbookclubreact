// src/ReturnPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { gql, useQuery, useMutation } from "@apollo/client";
import useAuth from "./hooks/useAuth";
import "./ui.css";

const GET_ADMINS = gql`
  query Admins {
    admins {
      memberId
      memberName
      email
    }
  }
`;

const RETURN_BOOK = gql`
  mutation ReturnBook($bookId: String!, $receiverId: ID!) {
    returnBook(bookId: $bookId, receiverId: $receiverId) {
      loanId
      status
      receiver { memberId memberName }
    }
  }
`;

export default function ReturnPage() {
    const { state } = useLocation();
    const { bookId } = useParams(); // also in the URL
    const navigate = useNavigate();
    const auth = useAuth();
    const user = auth?.user ?? null;
    const isLoggedIn = Boolean(auth?.isAuthenticated || user);

    const book = state?.book || { bookId, bookName: "" };

    const { data, loading, error } = useQuery(GET_ADMINS);
    const [receiverId, setReceiverId] = useState("");

    const [returnBook, { loading: returning, error: mError }] = useMutation(RETURN_BOOK, {
        onCompleted: () => {
            alert("Return submitted. Thanks!");
            navigate("/");
        },
    });

    if (!isLoggedIn) {
        return (
            <main className="form-wrap">
                <div className="form-card">
                    <h2 className="form-title">Please sign in to continue</h2>
                    <div className="actions">
                        <button className="btn btn-primary" onClick={() => navigate("/login")}>Login</button>
                        <button className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
                    </div>
                </div>
            </main>
        );
    }

    const onSubmit = (e) => {
        e.preventDefault();
        if (!receiverId) { alert("Please select an admin."); return; }
        returnBook({ variables: { bookId: book.bookId, receiverId } });
    };

    return (
        <main className="form-wrap">
            <div className="form-card">
                <h1 className="form-title">Return “{book.bookName || "this book"}”</h1>
                <p className="form-note">Book ID: {book.bookId}</p>

                <form onSubmit={onSubmit}>
                    <label className="form-label" htmlFor="receiver">Who did you return it to?</label>
                    {loading ? (
                        <p>Loading admins…</p>
                    ) : error ? (
                        <p className="form-error">Error: {error.message}</p>
                    ) : (
                        <select
                            id="receiver"
                            className="form-input"
                            value={receiverId}
                            onChange={(e) => setReceiverId(e.target.value)}
                            required
                        >
                            <option value="">Select an admin…</option>
                            {data?.admins?.map((m) => (
                                <option key={m.memberId} value={String(m.memberId)}>
                                    {m.memberName} ({m.email})
                                </option>
                            ))}
                        </select>
                    )}

                    {mError && <p className="form-error" style={{ marginTop: 8 }}>{mError.message}</p>}

                    <div className="actions" style={{ marginTop: 16 }}>
                        <button className="btn btn-primary" type="submit" disabled={returning || loading}>
                            {returning ? "Submitting…" : "Submit Return"}
                        </button>
                        <button className="btn btn-ghost" type="button" onClick={() => navigate(-1)}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

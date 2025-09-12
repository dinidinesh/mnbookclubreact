// LendLoanPage.jsx
import React from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, gql } from "@apollo/client";
import useAuth from "./hooks/useAuth";
import './BooksList.css';

const APPROVE_BORROW = gql`
  mutation ApproveBorrow($loanId: ID!) {
    approveBorrow(loanId: $loanId) {
      loanId
      status
      holder { memberName }
    }
  }
`;

export default function LendLoanPage() {
    const auth = useAuth();
    const user = auth?.user ?? null;
    const isLoggedIn = Boolean(auth?.isAuthenticated || user);
    const { loanId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const bookIdFromUrl = searchParams.get("b");

    // ✅ Safe auth handling (no destructuring from possibly-undefined)
    //const auth = (typeof useAuth === "function" ? useAuth() : {}) || {};
    //const user = auth.user || null;
    //const isLoggedIn = !!auth.isAuthenticated || !!user;

    const [approveBorrow, { loading, error }] = useMutation(APPROVE_BORROW, {
        onCompleted: () => {
            alert("Marked as lent!");
            navigate("/");
        },
        onError: () => {
            // also rendered below
        },
    });

    if (!loanId) {
        return (
            <main style={{ padding: 24 }}>
                <h2>Missing loan information</h2>
                <p>This link is missing the loan id. Please open the email link again.</p>
                <button className="btn btn-primary" onClick={() => navigate("/")}>Back to list</button>
            </main>
        );
    }

    if (!isLoggedIn) {
        return (
            <main style={{ padding: 24 }}>
                <h2>Please log in to continue</h2>
                <p>You must be signed in to confirm the handover.</p>
                <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-primary" onClick={() => navigate("/login")}>Login</button>
                    <button className="btn btn-primary" onClick={() => navigate(-1)}>Cancel</button>
                </div>
            </main>
        );
    }

    const onConfirm = () => approveBorrow({ variables: { loanId } });

    return (
        <main style={{ padding: 24 }}>
            <h2>Confirm handover of {bookIdFromUrl}</h2>
            <p>Click confirm after you physically hand the book to the requester.</p>

            {/*<p style={{ opacity: 0.7 }}><small>Loan ID: {loanId}</small></p>*/}

            {error && (
                <div className="form-error" role="alert" style={{ margin: "12px 0" }}>
                    {error.message}
                </div>
            )}

            <button
                disabled={loading}
                onClick={onConfirm}
                className="btn btn-primary"
            >
                {loading ? "Confirming..." : "Confirm Lend"}
            </button>

            <button
                className="btn btn-primary"
                style={{ marginLeft: 8 }}
                onClick={() => navigate(-1)}
            >
                Cancel
            </button>
        </main>
    );
}

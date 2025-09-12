import React, { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation } from "@apollo/client";
import useAuth from "./hooks/useAuth";
import { REQUEST_BORROW } from "./queries";
import "./ui.css";

export default function BorrowPage() {
    const { state } = useLocation();            // <-- book is passed in here
    const navigate = useNavigate();
    const { bookId } = useParams();             // for display / mutation variable
    const auth = useAuth?.() ?? {};
    const user = auth.user || null;

    const isAuthed = !!auth.isAuthenticated || !!user;
    const isAdmin =
        (typeof auth.hasRole === "function" && auth.hasRole("ADMIN")) ||
        (user?.role && String(user.role).toUpperCase().includes("ADMIN"));

    const book = state?.book || null;           // <--- the book object from caller

    const currentHolderName = useMemo(() => {
        if (!book) return "Unknown";
        return (
            book.holdingMember?.memberName ||
            book.owner?.memberName ||
            "Unassigned"
        );
    }, [book]);

    const isBorrowed = !!book?.borrower;

    const [requestBorrow, { loading: borrowLoading }] = useMutation(REQUEST_BORROW, {
        onCompleted: () => {
            alert("Request sent! The current holder has been emailed with a confirm link.");
            navigate("/"); // or navigate(-1)
        },
        onError: (e) => alert(e.message),
    });

    if (!isAuthed) {
        return (
            <main className="form-wrap">
                <div className="form-card">
                    <h2 className="form-title">Please sign in to borrow</h2>
                    <p className="form-note">You need to be logged in to request a book.</p>
                    <div className="actions">
                        <button className="btn btn-primary" onClick={() => navigate("/login")}>Login</button>
                        <button className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
                    </div>
                </div>
            </main>
        );
    }

    if (isAdmin) {
        return (
            <main className="form-wrap">
                <div className="form-card">
                    <h2 className="form-title">Admins can’t borrow from here</h2>
                    <p className="form-note">Use the admin “Edit” flow to manage loans or test handovers.</p>
                    <button className="btn btn-ghost" onClick={() => navigate(-1)}>Go back</button>
                </div>
            </main>
        );
    }

    if (!book) {
        // We were linked here directly without state. Don’t query; just bail gracefully.
        return (
            <main className="form-wrap">
                <div className="form-card">
                    <h2 className="form-title">No book context</h2>
                    <p className="form-note">
                        This page expects the calling screen to pass the book details.
                    </p>
                    <div className="actions">
                        <button className="btn btn-ghost" onClick={() => navigate("/")}>Back to list</button>
                    </div>
                </div>
            </main>
        );
    }

    const onConfirm = () => {
        requestBorrow({
            variables: { bookId: book.bookId || bookId, requesterId: String(user.memberId) },
        });
    };

    return (
        <main className="form-wrap">
            <div className="form-card">
                <h1 className="form-title">Borrow “{book.bookName}”</h1>
                <p className="form-note">by {book.authorName || "Unknown author"}</p>

                <div className="info-block">
                    <h3>How borrowing works</h3>
                    <ol className="list">
                        <li>You click <b>Confirm Borrow</b> to send a borrow request.</li>
                        <li>
                            The current holder (<b>{currentHolderName}</b>) gets an email with your name and email,
                            plus a one-click link to mark the book as lent.
                        </li>
                        <li>After the physical handover, the holder confirms via that link.</li>
                        <li>Then the book shows up under your “Borrowed” list until you return it.</li>
                    </ol>
                </div>

                <div className="summary">
                    <p><strong>Book ID:</strong> {book.bookId}</p>
                    <p><strong>Current holder:</strong> {currentHolderName}</p>
                    <p><strong>Your account:</strong> {user?.memberName} ({user?.email})</p>
                </div>

                {isBorrowed && (
                    <div className="form-error" role="alert">
                        This book is currently checked out. You can’t request it right now.
                    </div>
                )}

                <div className="actions">
                    <button
                        className="btn btn-primary"
                        disabled={borrowLoading || isBorrowed}
                        onClick={onConfirm}
                    >
                        {borrowLoading ? "Sending request…" : "Confirm Borrow"}
                    </button>
                    <button className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
                </div>
            </div>
        </main>
    );
}

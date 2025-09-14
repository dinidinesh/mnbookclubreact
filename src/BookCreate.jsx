// src/BookCreate.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import "./ui.css";         // <-- shared buttons
import "./BookCreate.css";        // <-- form visuals to match theme

const API_BASE = process.env.REACT_APP_API_BASE_URL || ""



// const API_BASE = (process.env.REACT_APP_API_BASE_URL || "")
//     .toString()
//     .replace(/\/+$/,"");            // "" => same-origin (best in prod)
//const GQL = `${API_BASE}/graphql`; // make sure this URL does NOT redirect


const CREATE_BOOK = `
  mutation CreateBook($input: CreateBookInput!) {
    createBook(input: $input) { bookId }
  }
`;

const UPDATE_BOOK = `
  mutation UpdateBook($bookId: String!, $input: UpdateBookInput!) {
    updateBook(bookId: $bookId, input: $input) { bookId }
  }
`;

const BOOK_QUERY = `
  query GetBook($bookId: String!) {
    getBook(bookId: $bookId) {
      bookId
      bookName
      authorName
      bookDescription
      owner { memberId memberName }
      holdingMember { memberId memberName }
      borrower { memberId memberName }
    }
  }
`;

const MEMBERS_QUERY = `
  query GetMembers {
    getMembers { memberId memberName }
  }
`;

export default function BookCreate() {
    const navigate = useNavigate();
    const { bookId: routeBookId } = useParams();
    const location = useLocation();
    const isEdit = Boolean(routeBookId);

    // Auth (unconditional)
    const auth = useAuth();
    const isAuthed = !!auth?.isAuthenticated || !!auth?.user;
    const roles =
        (Array.isArray(auth?.user?.roles) && auth.user.roles.map(String)) ||
        (auth?.user?.role ? [String(auth.user.role)] : []);
    const isAdmin =
        (typeof auth?.hasRole === "function" && auth.hasRole("ADMIN")) ||
        roles.some((r) => r.toUpperCase().includes("ADMIN"));

    // State
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [originalBookId, setOriginalBookId] = useState("");

    const [form, setForm] = useState({
        bookId: "",
        bookName: "",
        authorName: "",
        bookDescr: "",
        ownerId: "",
        holdingMemberId: "",
        borrowerId: ""
    });

    // Preload from list state

    useEffect(() => {
        if (!isEdit) return;
        const b = location.state?.book;
        if (!b) return;

        setForm({
            bookId: b.bookId || "",
            bookName: b.bookName || "",
            authorName: b.authorName || "",
            bookDescription:
                b.bookDescription ?? b.book_descr ?? b.bookDescr ?? b.description ?? "",
            ownerId: b.owner?.memberId ?? "",
            holdingMemberId: b.holdingMember?.memberId ?? (b.activeLoan?.holder?.memberId != null ? String(b.activeLoan.holder.memberId) : ""),
            borrowerId: b.borrower?.memberId ?? (b.activeLoan?.receiver?.memberId != null ? String(b.activeLoan.receiver.memberId) : "")
        });
        setOriginalBookId(b.bookId || "");
    }, [isEdit, location.state]);

    // Members
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(`${API_BASE}/graphql`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ query: MEMBERS_QUERY })
                });
                if (!res.ok) throw new Error(`Failed to load members (${res.status})`);
                const json = await res.json();
                if (json.errors?.length) throw new Error(json.errors[0].message || "GraphQL error");
                const data = json.data.getMembers || [];
                data.sort((a, b) => (a.memberName || "").localeCompare(b.memberName || ""));
                setMembers(data);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoadingMembers(false);
            }
        })();
    }, []);

    // Direct URL: fetch book
    useEffect(() => {
        if (!isEdit || location.state?.book) return;
        (async () => {
            try {
                const res = await fetch(`${API_BASE}/graphql`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ query: BOOK_QUERY, variables: { bookId: routeBookId } })
                });
                if (!res.ok) throw new Error(`Failed to load book (${res.status})`);
                const { data, errors } = await res.json();

                if (errors?.length) throw new Error(errors[0].message || "GraphQL error");
                const b = data.getBook;
                setForm({
                    bookId: b.bookId || "",
                    bookName: b.bookName || "",
                    authorName: b.authorName || "",
                    bookDescription: b.bookDescription ?? "",
                    ownerId: b.owner?.memberId ?? "",
                    holdingMemberId: b.holdingMember?.memberId ?? "",
                    borrowerId: b.borrower?.memberId ?? ""
                });
                setOriginalBookId(b.bookId || "");
            } catch (e) {
                setError(e.message);
            }
        })();
    }, [isEdit, location.state, routeBookId]);

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!isAuthed || !isAdmin) return setError("Not authorized.");
        const bookId = (form.bookId ?? "").trim();
        const bookName = (form.bookName ?? "").trim();
        const authorName = (form.authorName ?? "").trim();
        const bookDescription = (form.bookDescription ?? "").trim();

        if (!bookId) return setError("Book ID (sticker) is required.");
        if (!bookName) return setError("Book Name is required.");

        const payload = {
            bookId,
            bookName,
            authorName: authorName || null,
            bookDescr: bookDescription || null,
            ownerId: form.ownerId || null,
            holdingMemberId: form.holdingMemberId || null,
            borrowerId: form.borrowerId || null
        };

        try {
            setSaving(true);
            const body = !isEdit
                ? { query: CREATE_BOOK, variables: { input: payload } }
                : { query: UPDATE_BOOK, variables: { bookId: originalBookId, input: payload } };

            const res = await fetch(`${API_BASE}/graphql`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                const msg = await res.text().catch(() => "");
                throw new Error(msg || `Save failed (${res.status})`);
            }
            const json = await res.json();
            if (json.errors?.length) throw new Error(json.errors[0].message || "GraphQL error");
            navigate("/");
        } catch (e) {
            setError(e.message);
        } finally {
            setSaving(false);
        }
    };

    const title = isEdit ? "ಪುಸ್ತಕ ತಿದ್ದು (Edit Book)" : "ಹೊಸ ಪುಸ್ತಕ ಸೇರಿಸಿ";
    const submitLabel = isEdit ? (saving ? "Updating…" : "Update") : (saving ? "Saving…" : "Save");

    if (!isAuthed || !isAdmin) {
        return (
            <main className="form-wrap">
                <div className="form-card">
                    <h2 className="form-title">Not authorized</h2>
                    <p className="form-note">You must be an Admin to {isEdit ? "edit" : "create"} books.</p>
                    <button onClick={() => navigate(-1)} className="btn btn-ghost">Go back</button>
                </div>
            </main>
        );
    }

    return (
        <main className="form-wrap" lang="kn">
            <div className="form-card">
                <h1 className="form-title">{title}</h1>
                <p className="form-note">
                    {isEdit
                        ? "You can update the book’s details below (including Book ID)."
                        : "Book ID is the sticker on the book. Kannada text is fully supported."}
                </p>

                {error && <div className="form-error" role="alert">{error}</div>}

                <form onSubmit={onSubmit} className="form-grid" acceptCharset="UTF-8">
                    <div className="field">
                        <label htmlFor="bookId">Book ID (from sticker)</label>
                        <input
                            id="bookId"
                            name="bookId"
                            value={form.bookId}
                            onChange={onChange}
                            required
                            placeholder="e.g. MNKOK123"
                            className="input"
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="bookName">ಪುಸ್ತಕದ ಹೆಸರು (Book Name)</label>
                        <input
                            id="bookName"
                            name="bookName"
                            value={form.bookName}
                            onChange={onChange}
                            required
                            className="input"
                            placeholder="ಉದಾ: ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ"
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="authorName">ಕರ್ತೃ (Author)</label>
                        <input
                            id="authorName"
                            name="authorName"
                            value={form.authorName}
                            onChange={onChange}
                            className="input"
                            placeholder="ಉದಾ: ದಿವಾಕರ"
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="bookDescription">ವಿವರಣೆ (Description)</label>
                        <textarea
                            id="bookDescription"
                            name="bookDescription"
                            value={form.bookDescription}
                            onChange={onChange}
                            rows={8}
                            className="textarea"
                            placeholder="ಪುಸ್ತಕದ ಕುರಿತು ವಿವರ ಇಲ್ಲಿ ಬರೆಯಿರಿ…"
                        />
                    </div>

                    <div className="grid-2">
                        <div className="field">
                            <label htmlFor="ownerId">Owner (who owns the book)</label>
                            <select
                                id="ownerId"
                                name="ownerId"
                                value={form.ownerId}
                                onChange={onChange}
                                disabled={loadingMembers}
                                className="input"
                            >
                                <option value="">None</option>
                                {members.map((m) => (
                                    <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                                ))}
                            </select>
                        </div>

                        <div className="field">
                            <label htmlFor="holdingMemberId">Holding Member (currently holding)</label>
                            <select
                                id="holdingMemberId"
                                name="holdingMemberId"
                                value={form.holdingMemberId}
                                onChange={onChange}
                                disabled={loadingMembers}
                                className="input"
                            >
                                <option value="">None</option>
                                {members.map((m) => (
                                    <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="field">
                        <label htmlFor="borrowerId">Borrowing Member (if checked out)</label>
                        <select
                            id="borrowerId"
                            name="borrowerId"
                            value={form.borrowerId}
                            onChange={onChange}
                            disabled={loadingMembers}
                            className="input"
                        >
                            <option value="">None</option>
                            {members.map((m) => (
                                <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="actions">
                        <button type="submit" disabled={saving} className="btn btn-primary">
                            {submitLabel}
                        </button>
                        <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

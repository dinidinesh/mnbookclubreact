import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// Optional: if you have auth
// import { useAuth } from "./hooks/useAuth";

//const toNull = (v) => (v === "" ? null : v);

// top of file
const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";

const CREATE_BOOK = `
  mutation CreateBook($input: CreateBookInput!) {
    createBook(input: $input) {
      bookId
      bookName
      bookDescription
      owner { memberId memberName }
      holdingMember { memberId memberName }
      borrower { memberId memberName }
    }
  }
`;
const MEMBERS_QUERY = `
  query GetMembers {
    getMembers {
      memberId
      memberName
    }
  }
`;



export default function BookCreate() {
    const navigate = useNavigate();
    // const { token } = useAuth() || {};

    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        bookId: "",
        bookName: "",
        authorName: "",
        bookDescr: "",
        ownerId: "",           // "" => None => null
        holdingMemberId: "",
        borrowerId: ""
    });

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await fetch(`${API_BASE}/graphql`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ query: MEMBERS_QUERY }),
                });
                if (!res.ok) throw new Error(`Failed to load members (${res.status})`);
                const json = await res.json();
                if (json.errors?.length) throw new Error(json.errors[0].message || "GraphQL error");
                const data = json.data.getMembers;
                data.sort((a, b) => (a.memberName || "").localeCompare(b.memberName || ""));
                setMembers(data);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoadingMembers(false);
            }
        };
        fetchMembers();
    }, []);

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.bookId.trim()) return setError("Book ID (sticker) is required.");
        if (!form.bookName.trim()) return setError("Book Name is required.");

        // If your Member IDs are numeric (Long), convert here:
        // const parseMaybeNumber = (v) => {
        //     const val = toNull(v);
        //     if (val === null) return null;
        //     // If IDs are strings, just `return val;`
        //     return Number.isNaN(Number(val)) ? val : Number(val);
        // };

        const payload = {
            bookId: form.bookId.trim(),
            bookName: form.bookName.trim(),
            authorName: form.authorName.trim() || null,
            bookDescr: form.bookDescr.trim() || null,
            ownerId: form.ownerId || null,
            holdingMemberId: form.holdingMemberId || null,
            borrowerId: form.borrowerId || null
            //owner: parseMaybeNumber(form.ownerId),
            //holdingMember: parseMaybeNumber(form.holdingMemberId),
            //borrower: parseMaybeNumber(form.borrowerId)
        };

        try {
            setSaving(true);
            const res = await fetch(`${API_BASE}/graphql`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    // ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                //body: JSON.stringify(payload)
                body: JSON.stringify({query: CREATE_BOOK, variables: { input: payload }})
            });
            if (!res.ok) {
                const msg = await res.text().catch(() => "");
                throw new Error(msg || `Save failed (${res.status})`);
            }
            navigate("/"); // or /books
        } catch (e) {
            setError(e.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <main style={{ maxWidth: 720, margin: "1.25rem auto", padding: "0 1rem" }} lang="kn">
            <h1 style={{ marginBottom: ".75rem" }}>ಹೊಸ ಪುಸ್ತಕ ಸೇರಿಸಿ</h1>
            <p style={{ color: "#666", marginBottom: "1.25rem" }}>
                Book ID is the sticker on the book. Kannada text is fully supported.
            </p>

            {error && (
                <div style={{ color: "crimson", fontWeight: 600, marginBottom: 12 }}>
                    {error}
                </div>
            )}

            <form onSubmit={onSubmit} acceptCharset="UTF-8" style={{ display: "grid", gap: "1rem" }}>
                <div className="field">
                    <label htmlFor="bookId" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
                        Book ID (from sticker)
                    </label>
                    <input
                        id="bookId"
                        name="bookId"
                        value={form.bookId}
                        onChange={onChange}
                        required
                        placeholder="e.g. MNKOK123"
                        style={inputStyle}
                    />
                </div>

                <div className="field">
                    <label htmlFor="bookName" style={labelStyle}>ಪುಸ್ತಕದ ಹೆಸರು (Book Name)</label>
                    <input
                        id="bookName"
                        name="bookName"
                        value={form.bookName}
                        onChange={onChange}
                        required
                        style={inputStyle}
                        placeholder="ಉದಾ: ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ"
                    />
                </div>

                <div className="field">
                    <label htmlFor="authorName" style={labelStyle}>ಕರ್ತೃ (Author)</label>
                    <input
                        id="authorName"
                        name="authorName"
                        value={form.authorName}
                        onChange={onChange}
                        style={inputStyle}
                        placeholder="ಉದಾ: ದಿವಾಕರ"
                    />
                </div>

                <div className="field">
                    <label htmlFor="bookDescr" style={labelStyle}>ವಿವರಣೆ (Description)</label>
                    <textarea
                        id="bookDescr"
                        name="bookDescr"
                        value={form.bookDescr}
                        onChange={onChange}
                        rows={8}
                        style={textareaStyle}
                        placeholder="ಪುಸ್ತಕದ ಕುರಿತು ವಿವರ ಇಲ್ಲಿ ಬರೆಯಿರಿ…"
                    />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".85rem" }}>
                    <div className="field">
                        <label htmlFor="ownerId" style={labelStyle}>Owner (who owns the book)</label>
                        <select
                            id="ownerId"
                            name="ownerId"
                            value={form.ownerId}
                            onChange={onChange}
                            disabled={loadingMembers}
                            style={inputStyle}
                        >
                            <option value="">None</option>
                            {members.map(m => (
                                <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="field">
                        <label htmlFor="holdingMemberId" style={labelStyle}>Holding Member (currently holding)</label>
                        <select
                            id="holdingMemberId"
                            name="holdingMemberId"
                            value={form.holdingMemberId}
                            onChange={onChange}
                            disabled={loadingMembers}
                            style={inputStyle}
                        >
                            <option value="">None</option>
                            {members.map(m => (
                                <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="field">
                    <label htmlFor="borrowerId" style={labelStyle}>Borrowing Member (if checked out)</label>
                    <select
                        id="borrowerId"
                        name="borrowerId"
                        value={form.borrowerId}
                        onChange={onChange}
                        disabled={loadingMembers}
                        style={inputStyle}
                    >
                        <option value="">None</option>
                        {members.map(m => (
                            <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: "flex", gap: ".75rem" }}>
                    <button type="submit" disabled={saving} style={primaryBtn}>
                        {saving ? "Saving…" : "Save"}
                    </button>
                    <button type="button" onClick={() => navigate(-1)} style={secondaryBtn}>Cancel</button>
                </div>
            </form>
        </main>
    );
}

const inputStyle = {
    width: "100%", padding: "0.6rem 0.75rem", border: "1px solid #ccc",
    borderRadius: 8, fontSize: 16, fontFamily: 'system-ui, -apple-system, "Noto Sans Kannada", Segoe UI, Roboto, Ubuntu'
};
const textareaStyle = { ...inputStyle, lineHeight: 1.55, resize: "vertical", minHeight: "8rem" };
const labelStyle = { display: "block", fontWeight: 600, marginBottom: 6 };
const primaryBtn = { padding: ".6rem .9rem", borderRadius: 8, border: "1px solid #6200ea", background: "#6200ea", color: "#fff", fontWeight: 600, cursor: "pointer" };
const secondaryBtn = { padding: ".6rem .9rem", borderRadius: 8, border: "1px solid #ccc", background: "#f3f3f3", cursor: "pointer" };

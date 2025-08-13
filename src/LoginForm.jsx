// src/components/LoginForm.jsx
import React, { useState } from "react";
import { gql, useMutation } from "@apollo/client";
import { Link, useLocation, useNavigate } from "react-router-dom";

const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      accessToken
      member { memberId memberName email role }
      message
    }
  }
`;

const codeToMessage = (code) =>
    ({
        INVALID_CREDENTIALS: "Invalid email or password.",
        ACCOUNT_NOT_VERIFIED: "Your administrator has not yet approved your account. It might take upto 24 hours for the approval.",
        PENDING_EMAIL: "Your email address is not verified yet. Please check your email and verify with the OTP sent",
        ACCOUNT_LOCKED: "Your account is locked. Contact support.",
        RATE_LIMITED: "Too many attempts. Try again shortly.",
    }[code]);

export default function LoginForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: "", password: "", remember: true });
    const [showPw, setShowPw] = useState(false);
    const [msg, setMsg] = useState("");

    // Remove onError; handle inside try/catch so we don't double-set messages
    const [login, { loading }] = useMutation(LOGIN);

    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
        if (msg) setMsg(""); // clear stale message while typing
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg("");

        // Basic client-side checks (optional)
        if (!form.email || !form.password) {
            setMsg("Please enter email and password.");
            return;
        }

        try {
            const { data } = await login({
                variables: { email: form.email, password: form.password },
            });

            // Server returned no token (rare if you throw errors); show message if present
            if (!data?.login?.accessToken) {
                setMsg(data?.login?.message || "Login failed.");
                return;
            }

            const storage = form.remember ? window.localStorage : window.sessionStorage;
            storage.setItem("authToken", data.login.accessToken);
            storage.setItem("authUser", JSON.stringify(data.login.member));
            window.dispatchEvent(new Event('auth-changed'));

            const redirectTo = location.state?.from || "/";
            navigate(redirectTo, {
                replace: true,
                state: { message: data.login.message || "Welcome!" },
            });
        } catch (error) {
            // GraphQL errors
            const g = error?.graphQLErrors?.[0];
            const code = g?.extensions?.code;
            const friendly = codeToMessage(code);

            // Special case: unverified → jump to OTP screen with email prefilled
            if (code === "ACCOUNT_NOT_VERIFIED") {
                setMsg(friendly || g?.message || "Please verify your email.");
                //navigate("/verify-otp", { state: { email: form.email } });
                return;
            }

            // Network or unknown errors
            const net = error?.networkError?.message;
            const fallback =
                friendly ||
                g?.message ||
                (net && net.includes("Failed to fetch")
                    ? "Network error. Check your connection and try again."
                    : null) ||
                error?.message ||
                "Login failed. Please try again.";

            setMsg(fallback);
        }
    };

    return (
        <div style={{ maxWidth: 520, margin: "2rem auto", padding: "2rem", border: "1px solid #ddd", borderRadius: 12, background: "#fff" }}>
            <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>Sign in</h2>

            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                <Link to="/" style={{ color: "#6200ea", fontWeight: 600, textDecoration: "none" }}>← Back to Books</Link>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="email"><strong>Email</strong></label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        style={{ display: "block", width: "50%", padding: ".65rem", marginTop: ".35rem", borderRadius: 8, border: "1px solid #ccc" }}
                    />
                </div>

                <div style={{ marginBottom: "0.5rem" }}>
                    <label htmlFor="password"><strong>Password</strong></label>
                    <div style={{ display: "flex", width: "50%", gap: 8, alignItems: "center", marginTop: ".35rem" }}>
                        <input
                            id="password"
                            name="password"
                            type={showPw ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            value={form.password}
                            onChange={handleChange}
                            style={{ flex: 1, padding: ".65rem", borderRadius: 8, border: "1px solid #ccc" }}
                        />
                        <button type="button" onClick={() => setShowPw((s) => !s)} style={{ padding: ".55rem .75rem", borderRadius: 8, border: "1px solid #ccc", background: "#f3f3f3", cursor: "pointer" }}>
                            {showPw ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                <div style={{ marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
                        <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
                        Remember me
                    </label>
                    <Link to="/forgot-password" style={{ color: "#6200ea", textDecoration: "none" }}>Forgot password?</Link>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{ width: "100%", padding: ".85rem", background: "#6200ea", color: "white", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>
            </form>

            {/* aria-live so screen readers announce server errors */}
            <p aria-live="polite" style={{ minHeight: 24, marginTop: "1rem", color: "#b00020", textAlign: "center" }}>
                {msg}
            </p>

            <p style={{ marginTop: "1rem", textAlign: "center" }}>
                New here? <Link to="/register" style={{ color: "#6200ea" }}>Create an account</Link>
            </p>
        </div>
    );
}

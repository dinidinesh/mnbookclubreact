// src/components/LoginForm.jsx
import React, { useState } from "react";
import { gql, useMutation } from "@apollo/client";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./LoginForm.css";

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

    const [login, { loading }] = useMutation(LOGIN);

    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
        if (msg) setMsg("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg("");
        if (!form.email || !form.password) {
            setMsg("Please enter email and password.");
            return;
        }
        try {
            const { data } = await login({
                variables: { email: form.email, password: form.password },
            });

            if (!data?.login?.accessToken) {
                setMsg(data?.login?.message || "Login failed.");
                return;
            }

            const storage = form.remember ? window.localStorage : window.sessionStorage;
            storage.setItem("authToken", data.login.accessToken);
            storage.setItem("authUser", JSON.stringify(data.login.member));
            window.dispatchEvent(new Event("auth-changed"));

            const redirectTo = location.state?.from || "/";
            navigate(redirectTo, {
                replace: true,
                state: { message: data.login.message || "Welcome!" },
            });
        } catch (error) {
            const g = error?.graphQLErrors?.[0];
            const code = g?.extensions?.code;
            const friendly = codeToMessage(code);

            if (code === "ACCOUNT_NOT_VERIFIED") {
                setMsg(friendly || g?.message || "Please verify your email.");
                return;
            }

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
        <div className="login-wrap">
            <div className="login-card">
                <div className="login-toprow">
                    <h2 className="login-title">Sign in</h2>
                    <Link to="/" className="link-back" aria-label="Back to Books">← Back</Link>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={form.email}
                            onChange={handleChange}
                            className="input"
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <div className="pw-row">
                            <input
                                id="password"
                                name="password"
                                type={showPw ? "text" : "password"}
                                autoComplete="current-password"
                                required
                                value={form.password}
                                onChange={handleChange}
                                className="input"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPw((s) => !s)}
                                className="btn btn-ghost"
                                aria-pressed={showPw}
                            >
                                {showPw ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <div className="row-between">
                        <label className="check">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={form.remember}
                                onChange={handleChange}
                            />
                            Remember me
                        </label>
                        <Link to="/forgot-password" className="link">Forgot password?</Link>
                    </div>

                    <button type="submit" disabled={loading} className="btn btn-primary btn-block">
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p aria-live="polite" className="msg">
                    {msg}
                </p>

                <p className="meta">
                    New here?{" "}
                    <Link to="/register" className="link-strong">Create an account</Link>
                </p>
            </div>
        </div>
    );
}

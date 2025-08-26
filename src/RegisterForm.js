// src/components/RegisterForm.jsx
import React, { useMemo, useState } from "react";
import { useMutation, gql } from "@apollo/client";
import { Link, useNavigate } from "react-router-dom";

const REGISTER_MEMBER = gql`
  mutation RegisterMember($input: RegisterMemberInput!) {
    registerMember(input: $input) {
      message
    }
  }
`;

const codeToMessage = (code) =>
    ({
        EMAIL_ALREADY_REGISTERED: "This email is already registered with us. Please try with some other email or contact the administrator",
    }[code]);

const init = {
    memberName: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    zipCode: "",
    password: "",
    confirmPassword: "",
};

const emailRe =
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i; // basic but practical
const phoneRe =
    /^\+?1?[-.\s]?(\d{3})[-.\s]?(\d{3})[-.\s]?(\d{4})$/; // US formats like 612-555-1212
const zipRe = /^\d{5}(-\d{4})?$/; // 5 or ZIP+4
const passwordPolicy = (s) =>
    s.length >= 8 &&
    /[A-Z]/.test(s) &&
    /[a-z]/.test(s) &&
    /\d/.test(s); // 8+ with upper, lower, number

export default function RegisterForm() {
    const navigate = useNavigate();
    const [form, setForm] = useState(init);
    const [touched, setTouched] = useState({});
    const [msg, setMsg] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [showPw2, setShowPw2] = useState(false);

    const [registerMember, { loading }] = useMutation(REGISTER_MEMBER);

    // Field-level validation errors
    const errors = useMemo(() => {
        const e = {};

        // Name
        if (!form.memberName?.trim()) e.memberName = "Name is required.";
        else if (form.memberName.trim().length < 2) e.memberName = "Name must be at least 2 characters.";
        else if (form.memberName.length > 80) e.memberName = "Name must be ≤ 80 characters.";

        // Email
        if (!form.email) e.email = "Email is required.";
        else if (!emailRe.test(form.email)) e.email = "Enter a valid email address.";

        // Phone (optional)
        if (form.phone && !phoneRe.test(form.phone)) e.phone = "Enter a valid US phone number.";

        // Address 1/2 (optional) – just length caps
        if (form.address1 && form.address1.length > 100) e.address1 = "Address Line 1 must be ≤ 100 characters.";
        if (form.address2 && form.address2.length > 100) e.address2 = "Address Line 2 must be ≤ 100 characters.";

        // City (optional)
        if (form.city && form.city.length > 50) e.city = "City must be ≤ 50 characters.";

        // Zip
        if (!form.zipCode) e.zipCode = "ZIP code is required.";
        else if (!zipRe.test(form.zipCode)) e.zipCode = "Enter a valid ZIP code (e.g., 55401).";

        // Passwords
        if (!form.password) e.password = "Password is required.";
        else if (!passwordPolicy(form.password))
            e.password = "Use 8+ chars with upper, lower, and a number.";

        if (!form.confirmPassword) e.confirmPassword = "Confirm your password.";
        else if (form.confirmPassword !== form.password)
            e.confirmPassword = "Passwords do not match.";

        return e;
    }, [form]);

    const isValid = Object.keys(errors).length === 0;

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        if (msg) setMsg("");
    };

    const onBlur = (e) => {
        setTouched((t) => ({ ...t, [e.target.name]: true }));
    };

    const showErr = (name) =>
        touched[name] && errors[name] ? (
            <div style={{ color: "#b00020", marginTop: ".35rem", fontSize: ".9rem" }}>{errors[name]}</div>
        ) : null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setTouched({
            memberName: true,
            email: true,
            phone: true,
            address1: true,
            address2: true,
            city: true,
            zipCode: true,
            password: true,
            confirmPassword: true,
        });
        setMsg("");

        if (!isValid) {
            setMsg("Please fix the highlighted fields and try again.");
            return;
        }

        try {
            const { data } = await registerMember({
                variables: {
                    input: {
                        memberName: form.memberName.trim(),
                        email: form.email.trim(),
                        phone: form.phone || null,
                        city: form.city || null,
                        password: form.password,
                        address1: form.address1 || null,
                        address2: form.address2 || null,
                        zipCode: form.zipCode, // include if your backend accepts it; else remove
                    },
                },
            });

            const message = data?.registerMember?.message || "Registration successful.";
            // Friendly inline message + redirect to OTP page with email prefilled
            setMsg(message);
            navigate("/verify-otp", { state: { email: form.email } });
        } catch (error) {
            const g = error?.graphQLErrors?.[0];
            const code = g?.extensions?.code;
            const friendly = codeToMessage(code);
            if (code === "EMAIL_ALREADY_REGISTERED") {
                setMsg(friendly || g?.message || "Email already registered.");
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

    const inputStyle = {
        display: "block",
        width: "50%", // match your LoginForm
        padding: ".65rem",
        marginTop: ".35rem",
        borderRadius: 8,
        border: "1px solid #ccc",
    };

    return (
        <div
            style={{
                maxWidth: 520,
                margin: "2rem auto",
                padding: "2rem",
                border: "1px solid #ddd",
                borderRadius: 12,
                background: "#fff",
            }}
        >
            <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>
                Create your account
            </h2>

            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                <Link
                    to="/"
                    style={{ color: "#6200ea", fontWeight: 600, textDecoration: "none" }}
                >
                    ← Back to Books
                </Link>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                {/* Name */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="memberName">
                        <strong>Name *</strong>
                    </label>
                    <input
                        id="memberName"
                        name="memberName"
                        type="text"
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={80}
                        value={form.memberName}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("memberName")}
                </div>

                {/* Email */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="email">
                        <strong>Email *</strong>
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("email")}
                </div>

                {/* Phone (optional) */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="phone">
                        <strong>Phone</strong>{" "}
                        <span style={{ color: "#666", fontSize: ".9rem" }}>(optional)</span>
                    </label>
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        placeholder="e.g., 612-555-1212"
                        value={form.phone}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("phone")}
                </div>

                {/* Address 1 */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="address1">
                        <strong>Address Line 1</strong>
                    </label>
                    <input
                        id="address1"
                        name="address1"
                        type="text"
                        maxLength={100}
                        value={form.address1}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("address1")}
                </div>

                {/* Address 2 */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="address2">
                        <strong>Address Line 2</strong>
                    </label>
                    <input
                        id="address2"
                        name="address2"
                        type="text"
                        maxLength={100}
                        value={form.address2}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("address2")}
                </div>

                {/* City */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="city">
                        <strong>City *</strong>
                    </label>
                    <input
                        id="city"
                        name="city"
                        type="text"
                        maxLength={50}
                        value={form.city}
                        onChange={onChange}
                        onBlur={onBlur}
                        required
                        style={inputStyle}
                    />
                    {showErr("city")}
                </div>

                {/* ZIP */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="zipCode">
                        <strong>ZIP Code *</strong>
                    </label>
                    <input
                        id="zipCode"
                        name="zipCode"
                        type="text"
                        inputMode="numeric"
                        pattern="\d{5}(-\d{4})?"
                        placeholder="e.g., 55401"
                        required
                        value={form.zipCode}
                        onChange={onChange}
                        onBlur={onBlur}
                        style={inputStyle}
                    />
                    {showErr("zipCode")}
                </div>

                {/* Password */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="password">
                        <strong>Password *</strong>
                    </label>
                    <div style={{ display: "flex", width: "50%", gap: 8, alignItems: "center", marginTop: ".35rem" }}>
                        <input
                            id="password"
                            name="password"
                            type={showPw ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            minLength={8}
                            value={form.password}
                            onChange={onChange}
                            onBlur={onBlur}
                            style={{ flex: 1, padding: ".65rem", borderRadius: 8, border: "1px solid #ccc" }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPw((s) => !s)}
                            style={{ padding: ".55rem .75rem", borderRadius: 8, border: "1px solid #ccc", background: "#f3f3f3", cursor: "pointer" }}
                        >
                            {showPw ? "Hide" : "Show"}
                        </button>
                    </div>
                    {showErr("password")}
                    <div style={{ color: "#666", fontSize: ".9rem", marginTop: ".35rem" }}>
                        Use 8+ characters with uppercase, lowercase, and a number.
                    </div>
                </div>

                {/* Confirm Password */}
                <div style={{ marginBottom: "1rem" }}>
                    <label htmlFor="confirmPassword">
                        <strong>Confirm Password *</strong>
                    </label>
                    <div style={{ display: "flex", width: "50%", gap: 8, alignItems: "center", marginTop: ".35rem" }}>
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showPw2 ? "text" : "password"}
                            autoComplete="new-password"
                            required
                            value={form.confirmPassword}
                            onChange={onChange}
                            onBlur={onBlur}
                            style={{ flex: 1, padding: ".65rem", borderRadius: 8, border: "1px solid #ccc" }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPw2((s) => !s)}
                            style={{ padding: ".55rem .75rem", borderRadius: 8, border: "1px solid #ccc", background: "#f3f3f3", cursor: "pointer" }}
                        >
                            {showPw2 ? "Hide" : "Show"}
                        </button>
                    </div>
                    {showErr("confirmPassword")}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: ".85rem",
                        background: isValid ? "#6200ea" : "#9a86e2",
                        color: "white",
                        border: "none",
                        borderRadius: 8,
                        fontWeight: 600,
                        cursor: isValid ? "pointer" : "not-allowed",
                    }}
                >
                    {loading ? "Creating account..." : "Create account"}
                </button>
            </form>

            {/* form-level message */}
            <p
                aria-live="polite"
                style={{
                    minHeight: 24,
                    marginTop: "1rem",
                    color: msg?.toLowerCase().includes("failed") ? "#b00020" : "#6200ea",
                    textAlign: "center",
                    whiteSpace: "pre-line",
                }}
            >
                {msg}
            </p>

            <p style={{ marginTop: "1rem", textAlign: "center" }}>
                Already have an account?{" "}
                <Link to="/login" style={{ color: "#6200ea" }}>
                    Sign in
                </Link>
            </p>
        </div>
    );
}

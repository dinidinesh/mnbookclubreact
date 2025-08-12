import React, { useEffect, useState } from "react";
import { useMutation, gql } from "@apollo/client";
import { Link, useNavigate, useLocation } from "react-router-dom";

const VERIFY_OTP = gql`
  mutation VerifyOtp($email: String!, $otp: String!) {
    verifyOtp(email: $email, otp: $otp) { message }
  }
`;

// (optional) for resend
const RESEND_OTP = gql`
  mutation ResendOtp($email: String!) {
    resendOtp(email: $email) { message }
  }
`;

export default function OtpVerificationForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({ email: "", otp: "" });
    const [verifyOtp, { loading }] = useMutation(VERIFY_OTP);
    const [resendOtp, { loading: resending }] = useMutation(RESEND_OTP);
    const [message, setMessage] = useState("");

    // ✅ prefill email from navigation state
    useEffect(() => {
        const passedEmail = location?.state?.email || "";
        setFormData((p) => ({ ...p, email: passedEmail }));
    }, [location]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await verifyOtp({ variables: formData });
            setMessage(data.verifyOtp.message);

            // ✅ verified -> go to login/home
            navigate("/login", { state: { message: data.verifyOtp.message } });
        } catch (error) {
            console.error("OTP Verification Error:", error);
            setMessage("Invalid or expired OTP. Please try again.");
        }
    };

    const handleResend = async () => {
        try {
            const { data } = await resendOtp({ variables: { email: formData.email } });
            setMessage(data.resendOtp.message);
        } catch (e) {
            setMessage("Couldn't resend OTP. Try again shortly.");
        }
    };

    return (
        <div style={{ maxWidth: 600, margin: "2rem auto", padding: "2rem", border: "1px solid #ccc", borderRadius: 10, background: "#f9f9ff" }}>
            <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>Verify Your Email</h2>

            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                <Link to="/" style={{ color: "#6200ea", fontWeight: "bold", textDecoration: "none" }}>← Back to Books List</Link>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>Email *</strong>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly // ✅ keep it fixed
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem", background: "#eee" }}
                        />
                    </label>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>OTP *</strong>
                        <input
                            type="text"
                            name="otp"
                            value={formData.otp}
                            onChange={handleChange}
                            required
                            inputMode="numeric"
                            pattern="\d{6}"
                            placeholder="Enter 6-digit code"
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
                        />
                    </label>
                </div>

                <button type="submit" disabled={loading} style={{ display: "block", width: "100%", padding: "0.75rem", background: "#6200ea", color: "#fff", border: "none", borderRadius: 5, fontSize: "1rem" }}>
                    {loading ? "Verifying..." : "Verify OTP"}
                </button>
            </form>

            <div style={{ marginTop: "0.75rem", textAlign: "center" }}>
                <button onClick={handleResend} disabled={resending} style={{ background: "transparent", border: "none", color: "#6200ea", cursor: "pointer" }}>
                    {resending ? "Resending..." : "Resend OTP"}
                </button>
            </div>

            {message && <p style={{ marginTop: "1rem", textAlign: "center", color: "#6200ea" }}>{message}</p>}
        </div>
    );
}

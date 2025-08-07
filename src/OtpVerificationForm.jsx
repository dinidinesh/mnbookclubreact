import React, { useState } from "react";
import { useMutation, gql } from "@apollo/client";
import { Link, useNavigate } from "react-router-dom";

const VERIFY_OTP = gql`
  mutation VerifyOtp($email: String!, $otp: String!) {
    verifyOtp(email: $email, otp: $otp) {
      message
    }
  }
`;

export default function OtpVerificationForm() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: "", otp: "" });
    const [verifyOtp] = useMutation(VERIFY_OTP);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await verifyOtp({ variables: formData });
            setMessage(data.verifyOtp.message);

            // ✅ Navigate to success page with a message
            navigate("/success", { state: { message: data.verifyOtp.message } });
        } catch (error) {
            console.error("OTP Verification Error:", error);
            setMessage("Invalid or expired OTP. Please try again.");
        }
    };

    return (
        <div style={{ maxWidth: "600px", margin: "2rem auto", padding: "2rem", border: "1px solid #ccc", borderRadius: "10px", background: "#f9f9ff" }}>
            <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                Verify Your Email
            </h2>

            {/* Back link */}
            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                <Link to="/" style={{ color: "#6200ea", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Books List
                </Link>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>Email *</strong>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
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
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
                        />
                    </label>
                </div>

                <button
                    type="submit"
                    style={{
                        display: "block",
                        width: "100%",
                        padding: "0.75rem",
                        background: "#6200ea",
                        color: "#fff",
                        border: "none",
                        borderRadius: "5px",
                        fontSize: "1rem",
                    }}
                >
                    Verify OTP
                </button>
            </form>

            {message && <p style={{ marginTop: "1rem", textAlign: "center", color: "#6200ea" }}>{message}</p>}
        </div>
    );
}

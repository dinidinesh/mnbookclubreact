import React, { useState } from "react";
import { useMutation, gql } from "@apollo/client";
import { Link, useNavigate } from "react-router-dom";

// GraphQL mutation
const REGISTER_MEMBER = gql`
  mutation RegisterMember($input: RegisterMemberInput!) {
    registerMember(input: $input) {
      message
    }
  }
`;

export default function RegisterForm() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        city: "",
        password: ""
    });

    const [registerMember] = useMutation(REGISTER_MEMBER);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await registerMember({ variables: { input: formData } });
            setMessage(data.registerMember.message);
            alert(data.registerMember.message);
            navigate("/"); // Redirect back to books list
        } catch (error) {
            console.error("Registration Error:", error);
            setMessage("Registration failed. Please try again.");
        }
    };

    return (
        <div style={{ maxWidth: "600px", margin: "2rem auto", padding: "2rem", border: "1px solid #ccc", borderRadius: "10px", background: "#f9f9ff" }}>
            <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                MN Kannada Odugara Katte - Member Registration
            </h2>

            {/* Navigation link back to home */}
            <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                <Link to="/" style={{ color: "#6200ea", fontWeight: "bold", textDecoration: "none" }}>
                    ← Back to Books List
                </Link>
            </div>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>Name *</strong>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
                        />
                    </label>
                </div>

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
                        <strong>Phone *</strong>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
                        />
                    </label>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>City *</strong>
                        <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            style={{ display: "block", width: "100%", padding: "0.5rem", marginTop: "0.5rem" }}
                        />
                    </label>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                    <label>
                        <strong>Password *</strong>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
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
                    Register
                </button>
            </form>

            {message && <p style={{ marginTop: "1rem", textAlign: "center", color: "#6200ea" }}>{message}</p>}
        </div>
    );
}

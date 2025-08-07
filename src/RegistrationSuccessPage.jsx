import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function SuccessPage({ message }) {
    const navigate = useNavigate();

    useEffect(() => {
        // Automatically redirect to home page after 3 seconds
        const timer = setTimeout(() => {
            navigate("/");
        }, 3000);

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div style={{ maxWidth: "600px", margin: "4rem auto", textAlign: "center", padding: "2rem", border: "1px solid #ccc", borderRadius: "10px", background: "#f0fff4" }}>
            <h2 style={{ color: "#2e7d32" }}>✅ {message || "Registration Successful!"}</h2>
            <p>You will be redirected to the Books List shortly...</p>
        </div>
    );
}

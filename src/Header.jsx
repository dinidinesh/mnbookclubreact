import React from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";

export default function Header() {
    const navigate = useNavigate();
    const { token, user } = useAuth();

    const logout = () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUser");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");
        window.dispatchEvent(new Event("auth-changed"));
        navigate("/login", { replace: true, state: { message: "Signed out." } });
    };

    return (
        <header
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.75rem 1rem",
                borderBottom: "1px solid #eee",
                background: "#fff",
                position: "sticky",
                top: 0,
                zIndex: 10,
            }}
        >
            <Link to="/" style={{ textDecoration: "none", color: "#111", fontWeight: 700 }}>
                MN Kannada Odugara Katte
            </Link>

            <nav style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                {!token ? (
                    <>
                        <Link to="/login" style={{ color: "#6200ea", textDecoration: "none" }}>Login</Link>
                        <Link to="/register" style={{ color: "#6200ea", textDecoration: "none" }}>Register</Link>
                    </>
                ) : (
                    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <span style={{ color: "#555" }}>
              Hello{user?.memberName ? `, ${user.memberName}` : ""}!
            </span>
                        <button
                            onClick={logout}
                            style={{
                                padding: ".45rem .75rem",
                                borderRadius: 8,
                                border: "1px solid #ccc",
                                background: "#f3f3f3",
                                cursor: "pointer",
                            }}
                        >
                            Logout
                        </button>
                    </div>
                )}
            </nav>
        </header>
    );
}

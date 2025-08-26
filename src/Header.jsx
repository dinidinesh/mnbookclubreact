import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import "./Header.css";
import "./ui.css"; // shared buttons

export default function Header() {
    const navigate = useNavigate();
    const auth = useAuth();

    const isAuthed = !!auth?.isAuthenticated || !!auth?.user;
    const roles = (Array.isArray(auth?.user?.roles) && auth.user.roles.map(String)) ||
        (auth?.user?.role ? [String(auth.user.role)] : []);
    const isAdmin =
        (typeof auth?.hasRole === "function" && auth.hasRole("ADMIN")) ||
        roles.some((r) => r.toUpperCase().includes("ADMIN"));

    const displayName =
        auth?.user?.memberName || auth?.user?.name || auth?.user?.email || "Member";

    const handleLogout = async () => {
        if (typeof auth?.logout === "function") await auth.logout();
        navigate("/login");
    };

    const logout = () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUser");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");
        window.dispatchEvent(new Event("auth-changed"));
        navigate("/login", { replace: true, state: { message: "Signed out." } });
    };

    return (
        <header className="site-header">
            <div className="site-header__inner">
                {/* LEFT: welcome text */}
                <div className="site-header__left">
                    <span className="welcome">ನಮಸ್ಕಾರ, {displayName}</span>
                </div>

                {/* RIGHT: all links & buttons */}
                <nav className="site-header__right" aria-label="Main">
                    <ul className="nav__list">


                        {isAuthed && isAdmin && (
                            <li>
                                <NavLink to="/books/new" className="btn btn-outline">
                                    Add a Book
                                </NavLink>
                            </li>
                        )}

                        {!isAuthed ? (
                            <li>
                                <NavLink to="/login" className="btn btn-outline">
                                    Login / Register
                                </NavLink>
                            </li>
                        ) : (
                            <li>
                                <button className="btn btn-ghost" onClick={logout}>
                                    Logout
                                </button>
                            </li>
                        )}
                    </ul>
                </nav>
            </div>
        </header>
    );
}

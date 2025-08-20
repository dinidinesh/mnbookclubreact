import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "./hooks/useAuth";

// Reuse the same "isAdmin" logic you used in Header
function userIsAdmin(user) {
    return !!user && (
        (user.role && ["ADMIN", "ROLE_ADMIN"].includes(String(user.role).toUpperCase())) ||
        (Array.isArray(user.roles) &&
            user.roles.some(r => ["ADMIN", "ROLE_ADMIN"].includes(String(r?.name ?? r).toUpperCase()))) ||
        (Array.isArray(user.authorities) &&
            user.authorities.some(a => ["ADMIN", "ROLE_ADMIN"].includes(String(a?.authority ?? a).toUpperCase())))
    );
}

export default function RequireAuth({ requireAdmin = false, children }) {
    const location = useLocation();
    const { token, user, loading } = useAuth?.() || {}; // if your hook exposes loading

    // Avoid a flash while auth is initializing (optional)
    if (loading) return null; // or a spinner

    // Not logged in → send to login and remember where they tried to go
    if (!token) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // Logged in but not admin → 403 page
    if (requireAdmin && !userIsAdmin(user)) {
        return <Navigate to="/forbidden" replace />;
    }

    // Authorized → render nested routes or the child element
    return children ? children : <Outlet />;
}

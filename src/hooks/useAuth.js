import { useEffect, useState } from "react";

function getStoredAuth() {
    const token =
        localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
    const raw =
        localStorage.getItem("authUser") || sessionStorage.getItem("authUser");
    let user = null;
    try { user = raw ? JSON.parse(raw) : null; } catch {}
    return { token, user };
}

export default function useAuth() {
    const [auth, setAuth] = useState(getStoredAuth());

    useEffect(() => {
        const handle = () => setAuth(getStoredAuth());
        window.addEventListener("storage", handle);
        window.addEventListener("auth-changed", handle);
        return () => {
            window.removeEventListener("storage", handle);
            window.removeEventListener("auth-changed", handle);
        };
    }, []);

    return auth; // { token, user }
}

import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Banner from "./Banner";

export default function AppLayout() {
    return (
        <div style={{ background: "#fafafa", minHeight: "100vh" }}>
            <Header />
            <main style={{ maxWidth: 1000, margin: "0 auto", padding: "0 1rem 2rem" }}>
                <Banner />
                <Outlet />
            </main>
        </div>
    );
}

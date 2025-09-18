import React from "react";
import { Link } from "react-router-dom";
import "./Banner.css";
export default function Banner() {
    return (
        <div
            style={{
                background:
                    "linear-gradient(135deg, rgba(98,0,234,.08), rgba(98,0,234,.02))",
                border: "1px solid #eee",
                borderRadius: 9,
                padding: ".25rem",
                margin: ".25rem auto",
                textAlign: "center",
            }}
        >
            {/* Banner Image */}
            <header className="site-banner site-banner--fixed">
                <Link to="/" style={{textDecoration: "none", color: "#111", fontWeight: 700}}>
                    <img src="banner_blue.jpg" alt="Banner" className="banner-image"/>
                </Link>
            </header>
        </div>
    );
}

import React from "react";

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
                maxWidth: 1000,
                textAlign: "center",
            }}
        >
            {/* Banner Image */}
            <img src="banner.jpg" alt="Banner" className="banner-image"/>
        </div>
    );
}

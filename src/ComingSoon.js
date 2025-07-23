import React from 'react';
import './ComingSoon.css'; // Optional CSS file for styling

const ComingSoon = () => {
    return (
        <div className="coming-soon-container">
            <img
                src="/banner.jpg" // Make sure this file is in your public/ folder
                alt="Banner"
                className="coming-soon-banner"
            />
            <h1 className="coming-soon-message">Our website is coming soon!</h1>
            <p className="coming-soon-subtext">Stay tuned for something amazing.</p>
        </div>
    );
};

export default ComingSoon;

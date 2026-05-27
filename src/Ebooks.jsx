// src/Ebooks.jsx
import React from 'react';
import { useQuery } from '@apollo/client';
import { GET_EBOOKS } from './queries';
import './Ebooks.css';

function Ebooks() {
    const { loading, error, data } = useQuery(GET_EBOOKS);

    if (loading) return <p>Loading e-books...</p>;
    if (error) return <p>Error loading e-books: {error.message}</p>;

    return (
        <div className="ebooks-container">
            <h1>E-Books</h1>
            <div className="ebooks-grid">
                {data?.getEbooks?.map((ebook) => (
                    <div key={ebook.ebookId} className="ebook-card">
                        <h3>{ebook.fileName}</h3>
                        <p><strong>Size:</strong> {ebook.fileSize}</p>
                        <a
                            href={ebook.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                            download
                        >
                            View/Download
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Ebooks;

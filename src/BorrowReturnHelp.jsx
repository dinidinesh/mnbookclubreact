import React from "react";
import { Link } from "react-router-dom";
import "./ui.css"; // reuse your existing styles if any

export default function BorrowReturnHelp() {
    return (
        <main className="form-wrap" style={{ paddingTop: 24 }}>
            <div className="form-card" style={{ maxWidth: 900, margin: "0 auto" }}>
                <h1 className="form-title">Borrow & Return — How it works</h1>
                 <h2>Borrowing a Book (for members only)</h2>
                <ol className="list">
                    <li>
                        <strong>Find a book</strong><br />
                        On the books page, you’ll see a <b>Borrow</b> button on titles that are available.
                    </li>
                    <li>
                        <strong>Send the request</strong><br />
                        Click <b>Borrow</b> → you’ll land on a short page explaining the process. Hit <b>Confirm Borrow</b> to send your request.
                    </li>
                    <li>
                        <strong>Who gets the email?</strong>
                        <ul className="list">
                            <li>The current holder receives an email with your name, email, and a one-click <b>Mark as Lent</b> link.</li>
                            <li>If we don’t have a holder on record, I will get an email and will coordinate.</li>
                        </ul>
                    </li>
                    <li>
                        <strong>Meet &amp; handoff</strong>
                        <ul className="list">
                            <li>You can get the book during our monthly meeting or</li>
                            <li>Arrange pickup with the holder.</li>
                            <li>After you physically get the book, the holder clicks <b>Mark as Lent</b>.</li>
                        </ul>
                    </li>
                </ol>

                <h2>Lending a Book (for current holders)</h2>
                <ol className="list">
                    <li>
                        <strong>Watch for the email</strong><br />
                        Subject like: “Borrow request: [Book Title]”. It includes a <b>Mark as Lent</b> button.
                    </li>
                    <li>
                        <strong>Only click after handoff</strong><br />
                        Meet the requester, hand over the book, then click <b>Mark as Lent</b> in the email.
                        <ul className="list">
                            <li>You may be asked to log in.</li>
                            <li>The site records the handover and sets the requester as the new holder.</li>
                        </ul>
                    </li>
                </ol>
                <p>If the book isn’t with you anymore, please forward the email to the person holding it or let me know.</p>

                <h2>Returning a Book (for borrowers)</h2>
                <ol className="list">
                    <li>
                        <strong>Click Return</strong><br />
                        On the book card, click <b>Return</b>.
                    </li>
                    <li>
                        <strong>Choose who you gave it to</strong><br />
                        You’ll see a dropdown of admins. Select the admin you physically handed the book to and click <b>Submit Return</b>.
                    </li>
                    <li>
                        <strong>What happens next</strong><br />
                        The system closes your current loan and records that admin as the current holder of the book.
                    </li>
                </ol>

                <h2>Helpful Notes</h2>
                <ul className="list">
                    <li><b>Sign-in required:</b> You need to be logged in to borrow or confirm handovers.</li>
                    <li><b>Availability:</b> If a book is already out, you won’t see the Borrow button.</li>
                    <li><b>Contact:</b> If anything looks off (wrong holder, button missing), please let me know and I’ll fix it quickly.</li>
                    <li><b>Privacy:</b> We share only your name and email with the current holder so you can coordinate pickup.</li>
                </ul>

                <div className="actions" style={{ marginTop: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Link className="btn btn-ghost" to="/">Back to books</Link>
                </div>
            </div>
        </main>
    );
}

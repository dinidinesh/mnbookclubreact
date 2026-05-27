import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import AppLayout from './AppLayout';
import BooksList from './BooksList';
import LoginForm from "./LoginForm";
import BookCreate from "./BookCreate";
import RequireAuth from "./RequireAuth";
import BorrowPage from "./BorrowPage";
import LendLoanPage from "./LendLoanPage";
import ReturnPage from "./ReturnPage";
import BorrowReturnHelp from "./BorrowReturnHelp";
import BookReviewsPage from "./BooksReviewPage";
import WriteReviewPage from "./WriteReviewPage";
import Ebooks from './Ebooks';
//import Forbidden from "./Forbidden";

import RegisterForm from './RegisterForm';
import OtpVerificationForm from "./OtpVerificationForm";
import SuccessPage from "./RegistrationSuccessPage";

function App() {
  return (
    <div className="App">

        <Router>
            <Routes>
                {/* ✅ Make AppLayout the parent, and nest all pages inside */}
                <Route element={<AppLayout />}>
                    <Route path="/" element={<BooksList />} />
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/how-to-borrow-return" element={<BorrowReturnHelp />} />
                    <Route path="/register" element={<RegisterForm />} />
                    <Route path="/verify-otp" element={<OtpVerificationForm />} />
                    <Route path="/success" element={<SuccessPage />} />
                    {/* Logged-in users can access the Borrow page; we’ll do the check inside the page */}
                    <Route path="/books/:bookId/borrow" element={<BorrowPage />} />
                    <Route path="/loans/:loanId/lend" element={<LendLoanPage />} />
                    <Route path="/books/:bookId/return" element={<ReturnPage />} />
                    <Route path="/ebooks" element={<Ebooks />} />
                    {/* Admin-only routes */}
                    <Route element={<RequireAuth/>}>
                        <Route path="/books/:bookId/reviews" element={<BookReviewsPage />} />
                        <Route path="/books/:bookId/reviews/new" element={<WriteReviewPage />} />
                    </Route>

                    <Route element={<RequireAuth requireAdmin={true} />}>
                        <Route path="/books/new" element={<BookCreate />} />
                        <Route path="/books/:bookId/edit" element={<BookCreate />} />
                    </Route>
                </Route>
            </Routes>
        </Router>
    </div>
  );
}

export default App;

//import React from 'react';
// import ComingSoon from './ComingSoon'; // ✅ Make sure path is correct
//
// function App() {
//     return <ComingSoon />;
// }

//export default App;

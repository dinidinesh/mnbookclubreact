import React from 'react';
import {BrowserRouter as Router, Routes, Route, Link} from 'react-router-dom';
import AppLayout from './AppLayout';
import BooksList from './BooksList';
import LoginForm from "./LoginForm";
import ProtectedRoute from "./ProtectedRoute";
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
                    <Route path="/register" element={<RegisterForm />} />
                    <Route path="/verify-otp" element={<OtpVerificationForm />} />
                    <Route path="/success" element={<SuccessPage />} />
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

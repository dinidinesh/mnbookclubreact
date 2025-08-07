import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BooksList from './BooksList';
import RegisterForm from './RegisterForm';
import OtpVerificationForm from "./OtpVerificationForm";
import SuccessPage from "./RegistrationSuccessPage";

function App() {
  return (
    <div className="App">
        <Router>
            <Routes>
                <Route path="/" element={<BooksList />} />
                <Route path="/login" element={<RegisterForm />} />
                <Route path="/verify-otp" element={<OtpVerificationForm />} />
                <Route path="/success" element={<SuccessPage />} />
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

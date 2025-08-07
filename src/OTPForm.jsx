// OTPForm.jsx
import React, { useState } from 'react';
import axios from 'axios';

const OTPForm = () => {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');

    const handleVerify = async (e) => {
        e.preventDefault();
        const mutation = `
      mutation {
        verifyOtp(email: "${email}", otp: "${otp}") {
          message
        }
      }
    `;
        const res = await axios.post('/graphql', { query: mutation });
        alert(res.data.data.verifyOtp.message);
    };

    return (
        <form onSubmit={handleVerify}>
            <h2>Verify Email</h2>
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <button type="submit">Verify</button>
        </form>
    );
};

export default OTPForm;

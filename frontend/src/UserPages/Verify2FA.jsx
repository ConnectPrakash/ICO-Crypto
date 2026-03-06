import axios from 'axios';
import React, { use, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Verify2FA() {

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const inputRef = useRef(null);
    const location = useLocation();

    const navigate = useNavigate();
    const {login} = useAuth();

    const userId = location.state?.userId;

    useEffect(() =>{
        if(!userId){
            navigate("/login");
        }

        inputRef?.current?.focus();
    },[userId, navigate])

    const handleVerify = async(e) =>{
        e.preventDefault();

        if(otp.length !== 6) return;

        try {
            setLoading(true);
            setError("");

            const res = await axios.post(
                "http://localhost:5000/api/auth/verify-login-2fa",
                {userId, token:otp}
            );

            login(res.data);
            
            navigate("/user/dashboard");
            
        } catch (error) {
            setError(error.response?.data?.message || "Invalid OTP")
        } finally{
            setLoading(false);
        }
    }
  return (
    <div className='min-h-screen flex items-center justify-center bg-slate-100'>
       <div className='w-full max-w-md bg-white rounded-sm shadow-lg p-8'>
          <h2 className='text-2xl font-semibold text-center mb-2'>
            Two-Factor Authentication
          </h2>

          <p className='text-center text-sm text-gray-500 mb-6'>
             Enter the 6-digit code from your authenticator app
          </p>

          <form onSubmit={handleVerify} className='space-y-4'>
              <input
              ref={inputRef}
              type='text'
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g,""))}
              className='input text-center tracking-widest text-lg'
              placeholder='.....'
              />

              {
                error && (
                    <p className='text-sm text-red-500 text-center'>{error}</p>
                )
              }

              <button

              disabled={loading || otp.length !== 6}
              className={`w-full py-2 rounded-md text-white 
                ${loading || otp.length !== 6
                    ? "bg-indigo-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }
                `}
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>
          </form>

          <p className='text-center text-sm text-gray-500 mt-6'>
             Open Google Authenticator / Authy to get Your Code
          </p>
       </div>
    </div>
  )
}

export default Verify2FA

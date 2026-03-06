import React from 'react'

function Login2FA() {
  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
       <div className='bg-white w-full max-w-sm p-6 rounded-sm shadow'>
         <h2 className='text-xl font-semibold text-center mb-4'>
            Two-Factor Authentication
         </h2>
          <p className="text-sm text-gray-600 text-center mb-4">
          Enter the 6-digit code from your Authenticator app
        </p>

        <input 
        type='text'
        maxLength={6}
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        className='w-full border rounded-sm px-3 py-2 mb-3 text-center tracking-widest'
        />

        <button
        onClick={verifyOTP}
        disabled={loading}
        className='w-full bg-black text-white py-2 rounded-sm hover:bg-gray-800'
        >
            {loading ? "Verifying....":"Verify"}
        </button>
       </div>
    </div>
  )
}

export default Login2FA

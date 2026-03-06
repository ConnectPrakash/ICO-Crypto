import axios from 'axios';
import { KeyRound, QrCode, ShieldCheck } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react'

function Enable2FA() {
    const [qrcode, setQrCode] = useState(null);
    const [otp, setOtp] = useState(Array(6).fill(""));
    const inputsRef = useRef([]);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [is2FAEnabled, setIs2FAEnabled] = useState(false);

    
    const user = JSON.parse(localStorage.getItem("user"));
    const token = user?.token;


    useEffect(() =>{
        const fetchStatus = async () =>{

            console.log("fetchStatus",user?.user?.id);

            try {
                const res = await axios.get(`http://localhost:5000/api/auth/singleUser/${user?.user?.id}`);
               
                console.log("fetch twoFactorEnabled",res.data);
                  setIs2FAEnabled(res?.data?.twoFactorEnabled);

            } catch (error) {
                console.error("Failed to fetch 2FA status");
            }
        };

        fetchStatus();
    },[]);

    const setup2FA = async () => {
        try {
            setLoading(true);

            const res = await axios.post("http://localhost:5000/api/auth/2fa/setup",{},{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            console.log("qrcode generation",res.data.qrCode);
            
            setQrCode(res.data.qrCode);

        } catch (error) {
            console.error(error);
            alert("Failed to setup 2FA");
        } finally {
            setLoading(false);
        }
    }

    const verify2FA = async () => {

        try {

            setLoading(true);

            const finalOtp = otp.join("");

            await axios.post("http://localhost:5000/api/auth/2fa/verify", {
                token: finalOtp
            },{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            setSuccess(true);
            setIs2FAEnabled(true);

        } catch (error) {
            alert("Invalid OTP");
        } finally {
            setLoading(false);
        }
    }

    const disable2FA = async() => {
            const confirm = window.confirm(
                "Are you sure you want to disable Two-Factor Authenitication?"
            );

            if(!confirm) return;

            try {
                setLoading(true);

                await axios.post(
                    "http://localhost:5000/api/auth/2fa/disable",
                    {},
                    {
                        headers:{
                            Authorization:`Bearer ${token}`
                        }
                    }
                );


                setIs2FAEnabled(false);
                setQrCode(null);
                setOtp("");
                setSuccess(false);
                
            } catch (error) {
                alert("Failed to disable 2FA")
            } finally{
                setLoading(false);
            }
    }

    const handlePaste = (e) =>{
   e.preventDefault();
  const pasted = e.clipboardData.getData("text").slice(0, 6);

  if (!/^\d{6}$/.test(pasted)) return;

  setOtp(pasted.split(""));
  inputsRef.current[5]?.focus();
    }

    const handleChange = (value, index) => {
  if (!/^\d?$/.test(value)) return;

  const newOtp = [...otp];
  newOtp[index] = value;
  setOtp(newOtp);

  if (value && index < 5) {
    inputsRef.current[index + 1]?.focus();
  }
};

const handleKeyDown = (e, index) => {
  if (e.key === "Backspace" && !otp[index] && index > 0) {
    inputsRef.current[index - 1]?.focus();
  }
};
    return (
        <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200'>
            <div className='bg-white w-full max-w-md p-6 rounded-sm shadow-lg'>

                <div className='flex flex-col items-center mb-6'>
                   <ShieldCheck className='text-indigo-600' size={36} />
                    <h2 className='text-2xl font-semibold text-center mt-2'>
                      Enable Two-Factor Authentication
                   </h2>

                   <p className='text-sm text-gray-500 text-center mt-1'>
                        Add an extra layer of security to your account
                   </p>
                </div>
               
                {
                   !is2FAEnabled && !qrcode   && (
                        <button
                            onClick={setup2FA}
                            disabled={loading}
                            className='w-full py-3 bg-indigo-600 text-white rounded-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer'
                        >
                            {loading ? "Generating secure key..." : "Enable 2FA"}
                        </button>
                    )
                }

                {
                    is2FAEnabled && (
                        <button
                        onClick={disable2FA}
                        className='w-full py-3 bg-red-600 text-white rounded-sm hover:bg-red-700'>
                            Disable 2FA
                        </button>
                    )
                }

                {
                    qrcode && !success && (
                        <>
                         <div className='flex justify-center my-6'>
                            <div className='p-4 bg-slate-50 rounded-lg border border-gray-300'>
                                <img src={qrcode} alt='2FA QR Code' className='w-40 h-40' />
                            </div>
                         </div>
                          

                         <div className='flex items-center gap-2 text-sm text-gray-600 mb-4'>
                            <QrCode size={18}/>
                            Scan using Google Authenticator or Authy

                         </div>
                          
                          <div className='relatice mb-4'>
                              <KeyRound className='absolute left-3 top-3 text-gray-400' size={18}/>
                              
                               {/* <input
                                type='text'
                                placeholder='Enter 6-digit OTP'
                                value={otp}
                                maxLength={6}
                                onChange={(e) => setOtp(e.target.value)}
                                className='w-full pl-10 pr-3 border border-gray-300 rounded-sm text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500 px-3 py-2 mb-3'
                            /> */}


                              <div className='flex justify-center gap-2 mb-4' onPaste={handlePaste}>
                                 {
                                    otp.map((digit,index) =>(
                                        <input
                                        key={index}
                                        ref={(el) => (inputsRef.current[index] = el)}
                                        type='text'

                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(e.target.value, index)}
                                         onKeyDown={(e) => handleKeyDown(e, index)}

                                        className='w-12 h-12 border border-gray-300 rounded-sm text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500'
                                        />
                                    ))
                                 }
                              </div>
                                <button
                                onClick={verify2FA}
                                disabled={loading}
                                className='w-full py-3 bg-green- font-medium text-white py-2 rounded-sm
                                bg-indigo-600 cursor-pointer hover:bg-indigo-700 transition disabled:opacity-50'
                            >
                            {loading ? "Verifying..." : "Verify & Enable"}
                            </button>

                          </div>

                           
                        
                        </>
                    )
                }

                {
                    success && (
                        <div className='text-center text-green-600 font-medium'>
                            2FA Enabled Successfully
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default Enable2FA

import React, { useEffect } from 'react'
import { Eye, EyeOff } from "lucide-react"
import axios from 'axios';
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom';

function Signup() {
    const [showPass, setShowPass] = useState(false);
    const [form, setForm] = useState({
        userName: "",
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        sponsorCode:""
    });

    const location = useLocation();

    useEffect(() =>{
        const params = new URLSearchParams(location.search);
        const ref = params.get("ref");

        if(ref){
           setForm(prev => ({...prev, sponsorCode:ref}))
        }
    },[location.search]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/auth/register', form);
            alert("Account created Successfully");
        } catch (error) {
            alert(error);
        }
    }
    return (
        <div className='relative min-h-screen flex items-center justify-center overflow-hidden'>

            {/* <video 
            autoPlay
            loop
            muted
            playsInline
            className='absolute inset-0 w-full h-full object-cover'
            >
                <source src='/assets/bg-video.mp4' type='video/mp4'/>
            </video>
              <div className="absolute inset-0 bg-black/60"></div> */}


            <div className='relative z-10 w-full max-w-4xl bg-white rounded-xl shadow-lg shadow-blue-300 flex overflow-hidden'>
                {/* Left Panel */}
                <div className='w-1/2 bg-indigo-600 hidden md:block'>
                    <img src='/assets/register.png' alt='register' className='object-cover w-full h-full' /></div>

                <div className='w-full md:w-1/2 p-8'>
                    <h2 className='text-2xl font-semibold text-center'>Create Account</h2>
                    <p className='text-center text-sm text-gray-50 mb-6'>Register your account</p>

                    <form onSubmit={handleSubmit} className='space-y-4'>

                        <div className='grid grid-cols-2 gap-4'>
                           
                            <input
                                type='text'
                                name='userName'
                                placeholder='Username'
                                className='input'
                                onChange={handleChange}
                                required
                            />
                            <input
                                type='text'
                                name='fullName'
                                placeholder='Full Name'
                                className='input'
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <input
                            type='email'
                            name='email'
                            placeholder='Email Address'
                            className='input'
                            onChange={handleChange}
                            required
                        />

                        <div className='relative'>
                            <input
                                type={showPass ? "text" : "password"}
                                name='password'
                                placeholder='Password'
                                className='input pr-10'
                                onChange={handleChange}
                                required
                            />
                            <span
                                className='absolute right-3 top-3 cursor-pointer' onClick={() => setShowPass(!showPass)}
                            >
                                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                            </span>
                        </div>

                        <input
                            type='password'
                            name='confirmPassword'
                            placeholder='Confirm Password'
                            className='input'
                            onChange={handleChange}
                            required
                        />
                         {
                                form.sponsorCode && (
                                  <input
                                       type='text'
                                       name='sponsorCode'
                                       placeholder='Referral Code (Optional)'
                                       className='input bg-gray-100'
                                       value={form.sponsorCode}
                                       disabled
                                       onChange={handleChange}
                                       readOnly={location.search.includes("ref=")}
                                  />

                                )
                            }

                        <button className='w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700'>
                            Submit
                        </button>
                    </form>

                    <div className='mt-6 text-center text-sm text-gray-500'>Sign Up With</div>
                    <div className='flex justify-center gap-4 mt-3'>
                        <div className='social'><img src="/assets/google.png" alt='google' className='w-6 h-6' /></div>
                        <div className='social'><img src="/assets/apple.png" alt='apple' className='w-6 h-6' /></div>
                        <div className='social'><img src='/assets/telegram.png' alt='telegram' className='w-6 h-6' /></div>
                    </div>

                    <p className='text-center text-sm mt-4'>
                        Already have an account? <Link to='/' className='text-indigo-600 cursor-pointer'>Login</Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Signup

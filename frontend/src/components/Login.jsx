import axios from 'axios';
import { Eye, EyeOff } from 'lucide-react'
import React from 'react'
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
    const [showPass, setShowPass] = useState(false);
    const [form , setForm] = useState({email:"",password:"",remember:false});
    const {login} = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const {name, value, type, checked} = e.target;
        setForm({...form, [name]:type=== "checkbox" ? checked:value});
    };

    const handleSubmit = async(e) =>{
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:5000/api/auth/login",form);

            // localStorage.setItem("token",res.data.token);
            // alert("Login Successfully");
            // console.log("handleSubmit",res.data)

            if(res.data.twoFactorRequired){
                console.log("verify-2fa   asdfasdf")
                navigate("/verify-2fa",{
                    state:{userId:res.data.userId}
                });

                return;
            }

            login(res.data);
            
            navigate("/user/dashboard");

            // console.log(res.data);  
        } catch (error) {
            alert(error.response?.data?.message || "Login failed");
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
            </video> */}
              {/* <div className="absolute inset-0 bg-black/60"></div> */}
                 <div className='relative z-50 w-full max-w-4xl bg-white rounded-xl shadow-md shadow-blue-200 flex overflow-hidden'>
            {/* left panel */}
            <div className='w-1/2 bg-indigo-600 hidden md:block'>
               <img src='/assets/login.png' alt='login' className='w-full h-full'/>
            </div>
            {/* right panel */}
            <div className='w-full md:w-1/2 p-8'>
               <h2 className='text-2xl font-semibold text-center'>Welcome back!</h2>
               <p className='text-center text-sm text-gray-500 mb-6'>Log in with your email</p>

               <form onSubmit={handleSubmit} className='space-y-4'>
                   <div>
                      <label className='text-sm text-indigo-600'>Email Address <span className='text-red-500'>*</span></label>
                      <input 
                      type='email'
                      name='email'
                      className='input'
                      onChange={handleChange}
                      required
                      />
                   </div>

                   <div className='relative'>
                     <label className='text-sm text-indigo-600'>Password <span className='text-red-500'>*</span></label>
                     <input 
                     type={showPass ? "text" :"password"}
                     name='password'
                     className='input pr-10'
                     onChange={handleChange}
                     required
                     />
                     <span 
                     className='absolute right-3 top-9 cursor-pointer'
                     onClick={() => setShowPass(!showPass)}>
                         {
                            showPass ? <EyeOff size={18}/> : <Eye size={18}/>
                         }
                     </span>
                   </div>

                   <div className='flex items-center justify-between text-sm'>
                     <label className='flex items-center gap-2'>
                        <input type='checkbox' name='remember' onChange={handleChange}/>
                        Remember password
                     </label>

                     <span className='text-indigo-600 cursor-pointer'>Forgot Password?</span>
                   </div>
                   <button className='w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700'>
                    Login
                   </button>
               </form>

               <div className='mt-6 text-center text-sm text-gray-500'>or log in with</div>
                <div className='flex justify-center gap-4 mt-3'>
                        <div className='social'><img src="/assets/google.png" alt='google' className='w-6 h-6' /></div>
                        <div className='social'><img src="/assets/apple.png" alt='apple' className='w-6 h-6' /></div>
                        <div className='social'><img src='/assets/telegram.png' alt='telegram' className='w-6 h-6' /></div>
                </div>

                <p className='text-center text-sm mt-4'>
                    Don't have an account yet? <Link to='/signup' className='text-indigo-600 cursor-pointer'>Register</Link>
                </p>
            </div>
        </div>
      
    </div>
  )
}

export default Login

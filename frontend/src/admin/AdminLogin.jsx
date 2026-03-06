import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async(e) => {
        e.preventDefault();
        setError("")
        setLoading(true);

        try {
            console.log("working")
            const res = await axios.post("http://localhost:5000/api/admin/login",{email,password});

            console.log("response from server",res)

            localStorage.setItem("adminToken",res.data.token);

            navigate("/admin/dashboard");

        } catch (error) {
            setError(error.response?.data?.message || "Invalid credentials")
        } finally{
            setLoading(false);
        }
    }
  return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100 animate-fadeIn">
  <div className="bg-white p-5 md:p-10 rounded-3xl shadow-2xl w-full max-w-md md:m-0 m-3 border border-gray-200 transform transition duration-300 hover:scale-105">
    
    <h2 className="text-3xl font-extrabold text-center text-purple-700 mb-8 tracking-tight">
      Admin Login
    </h2>

    {error && (
      <p className="text-red-500 text-sm mb-6 text-center animate-pulse">
        {error}
      </p>
    )}

    <form onSubmit={handleSubmit} className="space-y-6">

      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-300 outline-none shadow-sm transition placeholder-gray-400"
        />
      </div>

      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="********"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-300 outline-none shadow-sm transition placeholder-gray-400"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>

    <p className="text-xs text-gray-400 mt-6 text-center">
      © 2026 Your Company. All rights reserved.
    </p>
  </div>
</div>

  )
}

export default AdminLogin

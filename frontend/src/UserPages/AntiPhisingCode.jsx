import axios from "axios";
import React, { useEffect, useState } from "react";

function AntiPhishingCode() {
  const [code, setCode] = useState("");
  const [currentCode, setCurrentCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;
  // 🔹 Fetch current anti-phishing code
  useEffect(() => {
    const fetchCode = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/auth/singleUser/${user?.user?.id}`);
        setCurrentCode(res?.data?.antiPhishingCode);
      } catch (err) {
        console.log(err);
      }
    };

    if (token) fetchCode();
  }, [token]);

  // 🔹 Save / Update
  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (code.length < 4) {
        setError("Code must be at least 4 characters");
        setLoading(false);
        return;
      }

      const res = await axios.post(
        "http://localhost:5000/api/auth/set-anti-phishing",
        { code },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(res.data.message);
      setCurrentCode(code);
      setCode("");
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delete Code
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to remove the anti-phishing code?"))
      return;

    try {
      setLoading(true);
      await axios.delete(
        "http://localhost:5000/api/auth/remove-anti-phishing",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setCurrentCode("");
      setSuccess("Anti-phishing code removed successfully");
    } catch (err) {
      setError("Failed to remove code");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Masked Code Display
  const maskedCode = currentCode
    ? currentCode.slice(0, 3) + "******"
    : "";

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border rounded-2xl shadow-sm p-6 space-y-6">
          
          {/* Header */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Anti-Phishing Code
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              This code will appear in all official emails from us.
              If an email does not contain your code, it may be phishing.
            </p>
          </div>

          {/* Current Code */}
          {currentCode && !editing && (
            <div className="bg-gray-50 border rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Current Code</p>
                <p className="font-semibold text-gray-900">{maskedCode}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEditing(true)}
                  className="text-indigo-600 hover:underline text-sm"
                >
                  Edit
                </button>

                <button
                  onClick={handleDelete}
                  className="text-red-500 hover:underline text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {/* Input Section */}
          {(editing || !currentCode) && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">
                Enter Secret Code
              </label>

              <input
                type="text"
                value={code}
                maxLength={20}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Example: MYSECURE123"
                className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />

              <p className="text-xs text-gray-400">
                4–20 characters. Letters and numbers recommended.
              </p>

              <button
                onClick={handleSave}
                disabled={loading || !code}
                className={`px-5 py-2 rounded-lg text-white font-medium transition ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {loading ? "Saving..." : "Save Code"}
              </button>
            </div>
          )}

          {/* Messages */}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          {success && (
            <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
              {success}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default AntiPhishingCode;

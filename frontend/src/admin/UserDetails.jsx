import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout/AdminLayout";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

const LIMIT = 10;

function UserDetails() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/auth/getAllUsersWithKyc`, {
        params: { page, limit: LIMIT, search },
      });
      setUsers(res.data.users);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(), 500);
    return () => clearTimeout(timer);
  }, [page, search]);

  const statusStyle = {
    approved: "bg-green-100 text-green-700",
    pending:  "bg-yellow-100 text-yellow-700",
    reject:   "bg-red-100 text-red-700",
  };

  return (
    <AdminLayout>
      <div className="space-y-5">

        {/* ── Header ───────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">User Management</h2>
            <p className="text-sm text-gray-400 mt-0.5">Manage and review registered users</p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition"
            />
          </div>
        </div>

        {/* ── Table Card ───────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">

          {/* Card Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
            <h3 className="text-white font-semibold text-sm">All Users</h3>
            <span className="text-xs text-purple-200 font-medium">
              Page {page} of {totalPages}
            </span>
          </div>

          {/* States */}
          {loading ? (
            <div className="divide-y divide-gray-50">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-9 h-9 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/3" />
                    <div className="h-2 bg-gray-100 rounded animate-pulse w-1/4" />
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded animate-pulse w-24 hidden sm:block" />
                  <div className="h-6 bg-gray-100 rounded-full animate-pulse w-16" />
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <img src="/assets/noData.png" alt="No data" className="w-28 mb-4 opacity-70" />
              <p className="text-sm text-gray-500 font-medium">No users found</p>
              {search && <p className="text-xs text-gray-400 mt-1">Try a different search term</p>}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 600 }}>
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Joined</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">User</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden md:table-cell">Email</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Role</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-t border-gray-50 hover:bg-indigo-50 transition-colors">

                      {/* Joined */}
                      <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(user.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit", month: "short", year: "numeric"
                        })}
                      </td>

                      {/* User */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.profileImage ? `http://localhost:5000/${user.profileImage}` : "/assets/profile.png"}
                            alt={user.fullName}
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-700 truncate">
                              {user.fullName || user.userName}
                            </p>
                            <p className="text-xs text-gray-400 font-mono truncate max-w-[100px]">
                              {user._id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-5 py-3.5 text-xs text-gray-500 hidden md:table-cell">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="px-5 py-3.5 hidden sm:table-cell">
                        <span className="px-2.5 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">
                          {user.role}
                        </span>
                      </td>

                      {/* KYC Status */}
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${statusStyle[user.kycStatus] || "bg-gray-100 text-gray-500"}`}>
                          {user.kycStatus || "Unknown"}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => navigate(`/admin/user/${user._id}`)}
                          className="px-3 py-1.5 text-xs rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium hover:from-purple-700 hover:to-indigo-700 transition cursor-pointer"
                        >
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Pagination ───────────────────────────── */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Showing page <span className="font-medium text-gray-600">{page}</span> of <span className="font-medium text-gray-600">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={13} /> Prev
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 text-xs rounded-lg font-medium transition ${
                      page === p
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-100 border border-gray-200 bg-white"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}

export default UserDetails;

import React, { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Clock, CheckCircle, XCircle, Search } from "lucide-react";

function AdminKyc() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [kycData, setKycData] = useState([]);
  const [pendingKyc, setPendingKyc] = useState(0);
  const [approvedKyc, setApprovedKyc] = useState(0);
  const [rejectedKyc, setRejectedKyc] = useState(0);
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    const fetchKycData = async () => {
      try {
        const data = await axios.get("http://localhost:5000/api/kyc/getAllKyc", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setKycData(data?.data?.data || []);
        setPendingKyc(data?.data?.pending || 0);
        setApprovedKyc(data?.data?.approved || 0);
        setRejectedKyc(data?.data?.rejected || 0);
      } catch (error) {
        console.error("Error fetching KYC data", error);
      }
    };
    fetchKycData();
  }, [token]);

  const filtered = kycData.filter((u) => {
    const q = search.toLowerCase();
    return (
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.nationality?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto p-4 sm:p-6 space-y-5">

          {/* ── Page Header ───────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">KYC Management</h1>
              <p className="text-sm text-gray-400 mt-0.5">Review and manage user KYC verifications</p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-60">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition bg-white"
              />
            </div>
          </div>

          {/* ── Stat Cards ─────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <StatCard title="Pending KYC"  value={pendingKyc}  icon={<Clock size={18} />}        accent="#f59e0b" bg="bg-amber-50"   text="text-amber-600" />
            <StatCard title="Approved KYC" value={approvedKyc} icon={<CheckCircle size={18} />}   accent="#10b981" bg="bg-emerald-50" text="text-emerald-600" />
            <StatCard title="Rejected KYC" value={rejectedKyc} icon={<XCircle size={18} />}       accent="#ef4444" bg="bg-red-50"     text="text-red-500" />
          </div>

          {/* ── KYC Table ──────────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">

            {/* Table Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-purple-200" />
                <h3 className="text-white font-semibold text-sm">KYC Requests</h3>
              </div>
              <span className="text-xs text-purple-200">
                {filtered.length} {filtered.length === 1 ? "record" : "records"}
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 560 }}>
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">User</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Country</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden md:table-cell">Submitted</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-14 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <ShieldCheck size={32} className="text-gray-200" />
                          <p className="text-sm text-gray-400">No KYC requests found</p>
                          {search && <p className="text-xs text-gray-300">Try adjusting your search</p>}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((user) => (
                      <tr key={user._id} className="border-t border-gray-50 hover:bg-indigo-50 transition-colors">

                        {/* User */}
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-semibold text-gray-700">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-gray-400 truncate max-w-[160px]">{user.email}</p>
                        </td>

                        {/* Country */}
                        <td className="px-5 py-3.5 text-xs text-gray-500 hidden sm:table-cell">
                          {user.nationality || "—"}
                        </td>

                        {/* Submitted */}
                        <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap hidden md:table-cell">
                          {new Date(user.submittedAt).toLocaleDateString("en-GB", {
                            day: "2-digit", month: "short", year: "numeric",
                          })}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-3.5">
                          <StatusBadge status={user.status} />
                        </td>

                        {/* Action */}
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => navigate(`/kyc-details/${user._id}`)}
                            className="px-3 py-1.5 text-xs rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium hover:from-purple-700 hover:to-indigo-700 transition cursor-pointer"
                          >
                            View
                          </button>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

/* ─── StatCard ───────────────────────────────────────────────────────────── */
const StatCard = ({ title, value, icon, accent, bg, text }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 flex items-center gap-4 shadow-sm hover:shadow transition-shadow">
    <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`} style={{ color: accent }}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-400 font-medium">{title}</p>
      <p className={`text-2xl font-bold mt-0.5 ${text}`}>{value}</p>
    </div>
  </div>
);

/* ─── StatusBadge ────────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const styles = {
    pending:  "bg-amber-50 text-amber-600",
    approved: "bg-emerald-50 text-emerald-600",
    rejected: "bg-red-50 text-red-500",
  };
  return (
    <span className={`inline-block px-2.5 py-1 rounded text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-500"}`}>
      {status ? status.charAt(0).toUpperCase() + status.slice(1) : "—"}
    </span>
  );
};

export default AdminKyc;

import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminLayout from "../AdminLayout/AdminLayout";
import { ShoppingCart, Search } from "lucide-react";

function PurchasedTokenHistory() {
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    if (!token) return;
    const fetchPurchases = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/ico/getIcoAllPurchases");
        setPurchaseHistory(res?.data || []);
      } catch (error) {
        console.error("Error fetching purchased tokens:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPurchases();
  }, [token]);

  if (!token) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <p className="text-sm text-red-500 font-medium">No admin token found. Please login.</p>
        </div>
      </AdminLayout>
    );
  }

  const filtered = purchaseHistory.filter((p) => {
    const q = search.toLowerCase();
    return (
      p?.userId?.fullName?.toLowerCase().includes(q) ||
      p?.projectId?.name?.toLowerCase().includes(q) ||
      p?.status?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout>
      <div className="space-y-4">

        {/* ── Header ───────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Purchased Token History</h1>
            <p className="text-xs text-gray-400 mt-0.5">All ICO token purchase transactions</p>
          </div>
          <div className="relative w-full sm:w-60">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search user, project, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition bg-white"
            />
          </div>
        </div>

        {/* ── Table Card ───────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          <div className="px-5 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart size={15} className="text-purple-200" />
              <h3 className="text-sm font-semibold text-white">Purchase Transactions</h3>
            </div>
            <span className="text-xs text-purple-200">
              {filtered.length} record{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {loading ? (
            <div className="divide-y divide-gray-50">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/4" />
                    <div className="h-2 bg-gray-100 rounded animate-pulse w-1/3" />
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded animate-pulse w-20 hidden sm:block" />
                  <div className="h-2.5 bg-gray-100 rounded animate-pulse w-16" />
                  <div className="h-6 bg-gray-100 rounded animate-pulse w-16" />
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 620 }}>
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">User</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Project</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden lg:table-cell">Stage ID</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Paid</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Tokens</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden md:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <ShoppingCart size={28} className="text-gray-200 mx-auto mb-2" />
                        <p className="text-sm text-gray-400">No purchase records found</p>
                        {search && <p className="text-xs text-gray-300 mt-1">Try adjusting your search</p>}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((purchase, index) => (
                      <tr key={purchase._id || index} className="border-t border-gray-50 hover:bg-indigo-50/40 transition-colors">

                        {/* User */}
                        <td className="px-5 py-3">
                          <p className="text-xs font-semibold text-gray-700">{purchase?.userId?.fullName || "N/A"}</p>
                          <p className="text-xs text-gray-400 sm:hidden">{purchase?.projectId?.name}</p>
                        </td>

                        {/* Project */}
                        <td className="px-5 py-3 hidden sm:table-cell">
                          <span className="text-xs font-medium text-gray-600 bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">
                            {purchase?.projectId?.name || "—"}
                          </span>
                        </td>

                        {/* Stage ID */}
                        <td className="px-5 py-3 hidden lg:table-cell">
                          <span className="text-xs font-mono text-gray-400 truncate max-w-[80px] block">
                            {purchase?.stageId || "—"}
                          </span>
                        </td>

                        {/* Paid Amount */}
                        <td className="px-5 py-3">
                          <span className="text-xs font-semibold text-gray-700">{purchase?.paidAmount}</span>
                          <span className="text-xs text-gray-400 ml-1">USDT</span>
                        </td>

                        {/* Token Amount */}
                        <td className="px-5 py-3 text-xs font-medium text-gray-600">
                          {(purchase?.tokenAmount ?? 0).toLocaleString()}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-3">
                          <StatusBadge status={purchase?.status} />
                        </td>

                        {/* Date */}
                        <td className="px-5 py-3 hidden md:table-cell">
                          <p className="text-xs text-gray-500 whitespace-nowrap">
                            {new Date(purchase?.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit", month: "short", year: "numeric",
                            })}
                          </p>
                          <p className="text-xs text-gray-300 whitespace-nowrap">
                            {new Date(purchase?.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
}

/* ─── StatusBadge ────────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const map = {
    ALLOCATED: "bg-emerald-50 text-emerald-600",
    PENDING:   "bg-amber-50 text-amber-600",
    FAILED:    "bg-red-50 text-red-500",
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-medium capitalize ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {status ? status.charAt(0) + status.slice(1).toLowerCase() : "—"}
    </span>
  );
};

export default PurchasedTokenHistory;

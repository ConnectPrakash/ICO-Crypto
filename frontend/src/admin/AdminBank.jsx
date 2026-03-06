import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout/AdminLayout";
import { Landmark, Plus, Pencil } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminBank() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchBanks(); }, []);

  const fetchBanks = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/admin/bank`);
      setBanks(res.data || []);
    } catch (error) {
      console.error("Error fetching banks", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-4">

        {/* ── Header ───────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Bank Management</h1>
            <p className="text-xs text-gray-400 mt-0.5">Manage company bank accounts for deposits & withdrawals</p>
          </div>
          <button
            onClick={() => navigate("/admin/bank-settings")}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition cursor-pointer w-fit"
          >
            <Plus size={13} /> Add Bank
          </button>
        </div>

        {/* ── Table Card ───────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          <div className="px-5 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Landmark size={15} className="text-purple-200" />
              <h3 className="text-sm font-semibold text-white">Bank Accounts</h3>
            </div>
            <span className="text-xs text-purple-200">{banks.length} account{banks.length !== 1 ? "s" : ""}</span>
          </div>

          {loading ? (
            <div className="divide-y divide-gray-50">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/4" />
                    <div className="h-2 bg-gray-100 rounded animate-pulse w-1/3" />
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded animate-pulse w-20 hidden sm:block" />
                  <div className="h-6 bg-gray-100 rounded animate-pulse w-14" />
                  <div className="h-5 bg-gray-100 rounded animate-pulse w-8" />
                </div>
              ))}
            </div>
          ) : banks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-2">
              <Landmark size={28} className="text-gray-200" />
              <p className="text-sm text-gray-400">No bank accounts found</p>
              <button
                onClick={() => navigate("/admin/bank-settings")}
                className="mt-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium transition"
              >
                + Add your first bank account
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 560 }}>
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Bank</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Account Name</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden md:table-cell">Account Number</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Currency</th>
                    <th className="px-5 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-5 py-2.5 text-right text-xs font-medium text-gray-400 uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {banks.map((bank) => (
                    <tr key={bank?._id} className="border-t border-gray-50 hover:bg-indigo-50/40 transition-colors">

                      {/* Bank */}
                      <td className="px-5 py-3">
                        <p className="text-xs font-semibold text-gray-700">{bank?.bankName}</p>
                        <p className="text-xs text-gray-400 sm:hidden">{bank?.accountName}</p>
                      </td>

                      {/* Account Name */}
                      <td className="px-5 py-3 text-xs text-gray-500 hidden sm:table-cell">
                        {bank?.accountName}
                      </td>

                      {/* Account Number */}
                      <td className="px-5 py-3 hidden md:table-cell">
                        <span className="text-xs font-mono text-gray-500">{bank?.accountNumber}</span>
                      </td>

                      {/* Currency */}
                      <td className="px-5 py-3 hidden sm:table-cell">
                        <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {bank?.currency}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-medium ${
                          bank?.status
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-red-50 text-red-500"
                        }`}>
                          {bank?.status ? "Active" : "Disabled"}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => navigate(`/admin/bank-settings/${bank?._id}`)}
                          className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium transition ml-auto cursor-pointer"
                        >
                          <Pencil size={11} /> Edit
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
}

export default AdminBank;

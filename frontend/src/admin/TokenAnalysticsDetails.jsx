import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { X, Users, Coins, TrendingUp, DollarSign, Pencil, CheckCircle } from "lucide-react";
import AdminLayout from "./AdminLayout/AdminLayout";

function TokenAnalysticsDetails() {
  const { id } = useParams();
  const [token, setToken] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [stages, setStages] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [showEdit, setShowEdit] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const now = new Date();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/tokens/token-analytics/${id}`);
        setToken(res.data.project);
        setBuyers(res.data.buyers || []);
        setStages(res.data.stageStats || []);
        setAnalytics(res.data.analytics || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleSaveStage = async (updatedData) => {
    try {
      setEditError("");
      setSaving(true);
      await axios.put(`http://localhost:5000/api/tokens/${id}/stage/${selectedStage._id}`, updatedData);
      setStages((prev) => prev.map((s) => s._id === selectedStage._id ? { ...s, ...updatedData } : s));
      setShowEdit(false);
      setSelectedStage(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
    } catch (error) {
      setEditError(error?.response?.data?.message || "Failed to update stage");
    } finally {
      setSaving(false);
    }
  };

  const getStageStatus = (stage) => {
    const start = new Date(stage.startDate);
    const end = new Date(stage.endDate);
    if (start < now && end > now) return "active";
    if (start > now) return "upcoming";
    return "ended";
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-4">

        {/* ── Token Header ─────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <img
            src={token?.tokenImage ? `http://localhost:5000/${token.tokenImage}` : "/assets/profile.png"}
            className="w-14 h-14 rounded-xl object-cover border border-gray-100 flex-shrink-0"
            alt="token"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-gray-800">{token?.name}</h2>
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded">
                {token?.symbol}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Total Supply: <span className="font-medium text-gray-600">{(token?.totalSupply ?? 0).toLocaleString()} {token?.symbol}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg self-start sm:self-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Analytics
          </div>
        </div>

        {/* ── Summary Cards ────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SummaryCard title="Total Buyers"         value={analytics.totalBuyers ?? 0}                           icon={<Users size={15} />}      accent="#6366f1" bg="bg-indigo-50"  text="text-indigo-600" />
          <SummaryCard title="Total Sold"           value={(analytics.soldTokens ?? 0).toLocaleString()}         icon={<Coins size={15} />}      accent="#8b5cf6" bg="bg-violet-50"  text="text-violet-600" />
          <SummaryCard title="Remaining Tokens"     value={(analytics.remainingTokens ?? 0).toLocaleString()}    icon={<TrendingUp size={15} />}  accent="#3b82f6" bg="bg-blue-50"    text="text-blue-600" />
          <SummaryCard title="Total Raised (USDT)"  value={(analytics.raisedAmount ?? 0).toLocaleString()}       icon={<DollarSign size={15} />}  accent="#10b981" bg="bg-emerald-50" text="text-emerald-600" />
        </div>

        {/* ── Token Stages ─────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Token Stages</h3>
              <p className="text-xs text-purple-200 mt-0.5">{stages.length} stage{stages.length !== 1 ? "s" : ""} configured</p>
            </div>
          </div>

          <div className="p-4">
            {stages.length === 0 ? (
              <div className="flex flex-col items-center py-10 gap-2">
                <Coins size={28} className="text-gray-200" />
                <p className="text-sm text-gray-400">No stages created for this token</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stages.map((stage, index) => {
                  const status = getStageStatus(stage);
                  return (
                    <div key={index} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
                      {/* Stage card header */}
                      <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {index + 1}
                          </span>
                          <span className="text-xs font-semibold text-gray-700">{stage.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <StageBadge status={status} />
                          <button
                            onClick={() => { setSelectedStage(stage); setShowEdit(true); }}
                            className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 font-medium transition cursor-pointer">
                            <Pencil size={11} /> Edit
                          </button>
                        </div>
                      </div>

                      {/* Stage card body */}
                      <div className="p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Price</span>
                          <span className="font-semibold text-gray-700">{stage.price} USDT</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Allocation</span>
                          <span className="font-medium text-gray-600">{stage.allocation?.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400">Sold</span>
                          <span className="font-medium text-gray-600">{stage.soldTokens?.toLocaleString()}</span>
                        </div>

                        {/* Progress bar */}
                        {stage.allocation > 0 && (
                          <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                              <span>Progress</span>
                              <span>{Math.min(Math.round((stage.soldTokens / stage.allocation) * 100), 100)}%</span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all"
                                style={{ width: `${Math.min((stage.soldTokens / stage.allocation) * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-xs">
                          <span className="text-gray-400">
                            {stage.startDate ? new Date(stage.startDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "—"} →{" "}
                            {stage.endDate ? new Date(stage.endDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                          </span>
                          <span className="font-semibold text-indigo-600">{stage.raisedAmount?.toLocaleString()} USDT</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── Buyers Table ─────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-700">User Purchases</h3>
              <p className="text-xs text-gray-400 mt-0.5">{buyers.length} buyer{buyers.length !== 1 ? "s" : ""}</p>
            </div>
          </div>

          {buyers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-2">
              <Users size={28} className="text-gray-200" />
              <p className="text-sm text-gray-400">No purchases yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ minWidth: 640 }}>
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {["User", "Invested", "Total Tokens", "Claimable", "Locked", "Available", "Date"].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {buyers.map((b, index) => (
                    <tr key={index} className="border-t border-gray-50 hover:bg-indigo-50/40 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-gray-700">{b.fullName || "—"}</p>
                        <p className="text-xs text-gray-400">{b.email || "—"}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-600 whitespace-nowrap">
                        {(b.paidAmount ?? 0).toLocaleString()} USDT
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                        {(b.totalTokens ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-xs font-semibold text-emerald-600">{(b.claimableTokens ?? 0).toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-xs font-medium text-amber-500">{(b.lockedTokens ?? 0).toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-gray-700 whitespace-nowrap">
                        {(b.availableBalance ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                        {b.purchaseDate ? new Date(b.purchaseDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* ── Edit Stage Modal ─────────────────────── */}
      {showEdit && selectedStage && (
        <EditStage
          stage={selectedStage}
          editError={editError}
          saving={saving}
          onClose={() => { setShowEdit(false); setEditError(""); }}
          onSave={handleSaveStage}
        />
      )}

      {/* ── Success Toast ─────────────────────────── */}
      {showSuccess && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white border border-gray-200 shadow-lg rounded-xl px-4 py-3 animate-bounce-in">
          <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={14} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-700">Stage updated successfully</p>
            <p className="text-xs text-gray-400">Changes have been saved</p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

/* ─── Summary Card ───────────────────────────────────────────────────────── */
const SummaryCard = ({ title, value, icon, accent, bg, text }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-sm hover:shadow transition-shadow">
    <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center mb-2.5`} style={{ color: accent }}>
      {icon}
    </div>
    <p className={`text-xl font-bold leading-none mb-1 ${text}`}>{value}</p>
    <p className="text-xs text-gray-400">{title}</p>
  </div>
);

/* ─── Stage Badge ────────────────────────────────────────────────────────── */
const StageBadge = ({ status }) => {
  const map = {
    active:   "bg-emerald-50 text-emerald-600",
    upcoming: "bg-amber-50 text-amber-600",
    ended:    "bg-red-50 text-red-500",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
};

/* ─── Edit Stage Modal ───────────────────────────────────────────────────── */
const EditStage = ({ stage, editError, saving, onClose, onSave }) => {
  const [form, setForm] = useState({
    name:       stage.name  || "",
    price:      stage.price || "",
    allocation: stage.allocation || "",
    startDate:  stage.startDate ? stage.startDate.split("T")[0] : "",
    endDate:    stage.endDate   ? stage.endDate.split("T")[0]   : "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden">

        {/* Modal header */}
        <div className="px-5 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Edit Stage</h3>
            <p className="text-xs text-purple-200 mt-0.5">{form.name}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer">
            <X size={14} />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-5 space-y-3">
          {editError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-medium px-3 py-2 rounded-lg">
              {editError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Price (USDT)</label>
              <input name="price" type="number" value={form.price} onChange={handleChange}
                placeholder="0.10"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition" />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Allocation</label>
              <input name="allocation" type="number" value={form.allocation} onChange={handleChange}
                placeholder="100,000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Start Date</label>
              <input name="startDate" type="date" value={form.startDate} onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">End Date</label>
              <input name="endDate" type="date" value={form.endDate} onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition" />
            </div>
          </div>
        </div>

        {/* Modal footer */}
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2">
          <button onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition cursor-pointer">
            Cancel
          </button>
          <button onClick={() => onSave(form)} disabled={saving}
            className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-lg transition cursor-pointer disabled:opacity-60">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TokenAnalysticsDetails;
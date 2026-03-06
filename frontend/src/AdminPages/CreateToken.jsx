import React, { useState } from "react";
import axios from "axios";
import { Plus, Trash2, Coins, BarChart2, Lock, Upload, ChevronDown } from "lucide-react";
import AdminLayout from "../admin/AdminLayout/AdminLayout";

function CreateToken() {
  const [form, setForm] = useState({
    name: "", symbol: "", totalSupply: "", minBuy: "", maxBuy: "",
    acceptedCurrency: "USDT", tokenImage: "",
    stages: [{ name: "Stage 1", price: "", startDate: "", endDate: "", allocation: "" }],
    vesting: { enabled: false, lockPeriodDays: "", releaseType: "INSTANT", releasePercentPerCycle: "" },
  });

  const addStage = () =>
    setForm({ ...form, stages: [...form.stages, { name: `Stage ${form.stages.length + 1}`, price: "", startDate: "", endDate: "", allocation: "" }] });

  const removeStage = (i) =>
    setForm({ ...form, stages: form.stages.filter((_, idx) => idx !== i) });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleStageChange = (index, field, value) =>
    setForm({ ...form, stages: form.stages.map((s, i) => i === index ? { ...s, [field]: value } : s) });

  const handleVestingChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, vesting: { ...form.vesting, [name]: type === "checkbox" ? checked : value } });
  };

  const handleImageChange = (e) => setForm({ ...form, tokenImage: e.target.files[0] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("adminToken");
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("symbol", form.symbol);
      formData.append("totalSupply", form.totalSupply);
      formData.append("acceptedCurrency", form.acceptedCurrency);
      formData.append("minBuy", form.minBuy);
      formData.append("maxBuy", form.maxBuy);
      formData.append("stages", JSON.stringify(form.stages.map(s => ({
        name: s.name, price: Number(s.price), allocation: Number(s.allocation), startDate: s.startDate, endDate: s.endDate,
      }))));
      if (form.tokenImage) formData.append("tokenImage", form.tokenImage);
      if (form.vesting.enabled) formData.append("vesting", JSON.stringify({
        enabled: true, lockPeriodDays: Number(form.vesting.lockPeriodDays),
        releaseType: form.vesting.releaseType, releasePercentPerCycle: Number(form.vesting.releasePercentPerCycle),
      }));
      await axios.post("http://localhost:5000/api/ico/create-ico", formData, { headers: { Authorization: `Bearer ${token}` } });
      alert("Token created successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <AdminLayout>
      <style>{`
        .inp {
          width:100%; padding:8px 12px; font-size:13px;
          border:1px solid #e5e7eb; border-radius:7px;
          outline:none; color:#374151; background:#fff;
          transition:border-color .15s, box-shadow .15s;
        }
        .inp::placeholder{color:#9ca3af;}
        .inp:focus{border-color:#818cf8;box-shadow:0 0 0 3px rgba(99,102,241,.1);}
        .inp:hover:not(:focus){border-color:#c4b5fd;}
        .lbl{display:block;font-size:11px;font-weight:500;color:#6b7280;margin-bottom:5px;letter-spacing:.02em;}
        .sec-hdr{
          padding:12px 16px;
          background:linear-gradient(to right,#7c3aed,#4f46e5);
          display:flex;align-items:center;justify-content:space-between;
        }
        .sec-hdr-left{display:flex;align-items:center;gap:8px;}
        .sec-hdr-icon{width:26px;height:26px;border-radius:6px;background:rgba(255,255,255,.15);
          display:flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0;}
        .sec-hdr-title{font-size:13px;font-weight:600;color:#fff;}
        .sec-hdr-sub{font-size:11px;color:#c4b5fd;margin-top:1px;}
        .sec-body{padding:16px;}
        .stage-card{border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;}
        .stage-head{
          padding:10px 14px;background:#f9fafb;
          border-bottom:1px solid #e5e7eb;
          display:flex;align-items:center;justify-content:space-between;
        }
      `}</style>

      <div className=" mx-auto">

        {/* ── Page Header ──────────────────────── */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">Create Token / ICO</h1>
            <p className="text-xs text-gray-400 mt-0.5">Configure your token sale, pricing stages and vesting</p>
          </div>
          <button type="submit" form="token-form"
            className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer whitespace-nowrap">
            Create Token
          </button>
        </div>

        <form id="token-form" onSubmit={handleSubmit} className="space-y-4">

          {/* ── Token Details ────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="sec-hdr">
              <div className="sec-hdr-left">
                <div className="sec-hdr-icon"><Coins size={14} /></div>
                <div>
                  <div className="sec-hdr-title">Token Details</div>
                  <div className="sec-hdr-sub">Basic token information and supply</div>
                </div>
              </div>
            </div>
            <div className="sec-body">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <F label="Token Name"><input name="name" placeholder="e.g. MyToken" onChange={handleChange} className="inp" /></F>
                <F label="Symbol"><input name="symbol" placeholder="e.g. MTK" onChange={handleChange} className="inp" /></F>
                <F label="Total Supply"><input name="totalSupply" type="number" placeholder="1,000,000" onChange={handleChange} className="inp" /></F>
                <F label="Min Buy">
                  <div className="relative">
                    <input name="minBuy" type="number" placeholder="100" onChange={handleChange} className="inp" style={{paddingRight:52}} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">{form.acceptedCurrency}</span>
                  </div>
                </F>
                <F label="Max Buy">
                  <div className="relative">
                    <input name="maxBuy" type="number" placeholder="10,000" onChange={handleChange} className="inp" style={{paddingRight:52}} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">{form.acceptedCurrency}</span>
                  </div>
                </F>
                <F label="Accepted Currency">
                  <div className="relative">
                    <select name="acceptedCurrency" value={form.acceptedCurrency} onChange={handleChange}
                      className="inp appearance-none pr-8">
                      <option value="USDT">USDT</option>
                      <option value="BNB">BNB</option>
                    </select>
                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </F>
              </div>

              {/* Token Image — compact row */}
              <div className="mt-3">
                <label className="lbl">Token Image</label>
                <label className="flex items-center gap-3 border border-dashed border-gray-300 rounded-lg px-3 py-2.5 bg-gray-50 hover:bg-indigo-50 hover:border-indigo-300 transition cursor-pointer">
                  <Upload size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="text-xs text-gray-500 truncate flex-1">
                    {form.tokenImage ? form.tokenImage.name : "Click to upload — PNG, JPG, SVG"}
                  </span>
                  {form.tokenImage && (
                    <span className="text-xs font-medium text-indigo-500 flex-shrink-0">Uploaded</span>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* ── Sale Stages ──────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="sec-hdr">
              <div className="sec-hdr-left">
                <div className="sec-hdr-icon"><BarChart2 size={14} /></div>
                <div>
                  <div className="sec-hdr-title">Sale Stages</div>
                  <div className="sec-hdr-sub">Configure ICO pricing stages and allocations</div>
                </div>
              </div>
              <button type="button" onClick={addStage}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/20 hover:bg-white/30 text-white rounded-lg transition cursor-pointer border border-white/20">
                <Plus size={12} /> Add Stage
              </button>
            </div>

            <div className="sec-body space-y-3">
              {form.stages.map((stage, index) => (
                <div key={index} className="stage-card">
                  <div className="stage-head">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="text-xs font-semibold text-gray-700">{stage.name}</span>
                    </div>
                    {form.stages.length > 1 && (
                      <button type="button" onClick={() => removeStage(index)}
                        className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition">
                        <Trash2 size={11} /> Remove
                      </button>
                    )}
                  </div>
                  <div className="p-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <F label="Price (USDT)">
                        <input type="number" placeholder="0.10" value={stage.price}
                          onChange={(e) => handleStageChange(index, "price", e.target.value)} className="inp" />
                      </F>
                      <F label="Allocation (Tokens)">
                        <input type="number" placeholder="100,000" value={stage.allocation}
                          onChange={(e) => handleStageChange(index, "allocation", e.target.value)} className="inp" />
                      </F>
                      <F label="Start Date">
                        <input type="datetime-local" value={stage.startDate}
                          onChange={(e) => handleStageChange(index, "startDate", e.target.value)} className="inp" />
                      </F>
                      <F label="End Date">
                        <input type="datetime-local" value={stage.endDate}
                          onChange={(e) => handleStageChange(index, "endDate", e.target.value)} className="inp" />
                      </F>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Vesting ──────────────────────────── */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="sec-hdr">
              <div className="sec-hdr-left">
                <div className="sec-hdr-icon"><Lock size={14} /></div>
                <div>
                  <div className="sec-hdr-title">Vesting Configuration</div>
                  <div className="sec-hdr-sub">Optional token lock and release schedule</div>
                </div>
              </div>
              {/* Toggle in header */}
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-purple-200 font-medium">
                  {form.vesting.enabled ? "Enabled" : "Disabled"}
                </span>
                <div className="relative">
                  <input type="checkbox" name="enabled" checked={form.vesting.enabled}
                    onChange={handleVestingChange} className="sr-only peer" />
                  <div className="w-8 h-4 bg-white/20 rounded-full peer-checked:bg-white transition-colors" />
                  <div className="absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4 peer-checked:bg-indigo-600" />
                </div>
              </label>
            </div>

            <div className="sec-body">
              {form.vesting.enabled ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <F label="Lock Period (Days)">
                    <input type="number" name="lockPeriodDays" placeholder="30"
                      onChange={handleVestingChange} className="inp" />
                  </F>
                  <F label="Release Type">
                    <div className="relative">
                      <select name="releaseType" value={form.vesting.releaseType}
                        onChange={handleVestingChange} className="inp appearance-none pr-8 bg-white">
                        <option value="INSTANT">Instant</option>
                        <option value="LINEAR">Linear</option>
                        <option value="CLIFF">Cliff</option>
                      </select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </F>
                  <F label="Release % Per Cycle">
                    <div className="relative">
                      <input type="number" name="releasePercentPerCycle" placeholder="10"
                        onChange={handleVestingChange} className="inp" style={{paddingRight:28}} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">%</span>
                    </div>
                  </F>
                </div>
              ) : (
                <div className="flex items-center gap-3 py-2 px-3 bg-gray-50 border border-dashed border-gray-200 rounded-lg">
                  <Lock size={14} className="text-gray-300 flex-shrink-0" />
                  <p className="text-xs text-gray-400">Vesting is disabled. Toggle to configure lock and release schedule.</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Submit Row ───────────────────────── */}
          <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <p className="text-xs text-gray-400">All fields marked are required before submission.</p>
            <button type="submit"
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition cursor-pointer">
              Create Token
            </button>
          </div>

        </form>
      </div>
    </AdminLayout>
  );
}

/* ─── Field wrapper ──────────────────────────────────────────────────────── */
const F = ({ label, children, className = "" }) => (
  <div className={className}>
    {label && <label className="lbl">{label}</label>}
    {children}
  </div>
);

export default CreateToken;

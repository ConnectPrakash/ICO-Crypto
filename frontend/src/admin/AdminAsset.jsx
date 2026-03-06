import axios from "axios";
import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout/AdminLayout";
import {
  ChevronDown, Plus, Layers, Edit, Trash2,
  Search, X, CheckCircle2, XCircle, Coins,
  ShieldCheck, ArrowUpDown, Wallet
} from "lucide-react";

const COIN_NETWORK_MAP = {
  BTC:  ["BTC"],
  ETH:  ["ERC20"],
  USDT: ["TRC20", "ERC20", "BEP20"],
  USDC: ["ERC20", "TRC20", "BEP20"],
  BNB:  ["BEP20"],
  TRX:  ["TRC20"],
};

const NETWORK_LABELS = {
  BTC:   "BTC (Bitcoin)",
  ERC20: "ERC20 (Ethereum)",
  TRC20: "TRC20 (Tron)",
  BEP20: "BEP20 (BSC)",
};

/* ── Stat Card ── */
function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-indigo-600" />
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-800 leading-none mt-0.5">{value}</p>
      </div>
    </div>
  );
}

/* ── Network Badge ── */
function NetworkBadge({ network }) {
  return (
    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs font-semibold">
      {network}
    </span>
  );
}

/* ── Field wrapper ── */
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const sharedInput = "w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition bg-white";

export default function AdminAsset() {
  const [assets, setAssets]               = useState([]);
  const [externalAssets, setExternalAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [showAssets, setShowAssets]       = useState(false);
  const [assetSearch, setAssetSearch]     = useState("");
  const [tableSearch, setTableSearch]     = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAssetData, setEditAssetData] = useState(null);

  const [form, setForm] = useState({
    name: "", symbol: "", type: "crypto", network: "TRC20", minDeposit: 0, image: "",
  });

  const token = localStorage.getItem("adminToken");

  const fetchCryptoAssets = async () => {
    setLoadingAssets(true);
    try {
      const res = await axios.get("https://api.coingecko.com/api/v3/coins/markets", {
        params: { vs_currency: "usd", order: "market_cap_desc", per_page: 100, page: 1, sparkline: false },
      });
      setExternalAssets(res.data.slice(0, 100).map((coin) => ({
        name: coin.name, symbol: coin.symbol.toUpperCase(), image: coin.image, type: "crypto",
      })));
    } catch { console.error("Failed to fetch crypto assets"); }
    finally { setLoadingAssets(false); }
  };

  const currencyCountryMap = { USD:"us",INR:"in",EUR:"eu",GBP:"gb",JPY:"jp",AUD:"au",CAD:"ca",SGD:"sg",CNY:"cn" };

  const fetchFiatAssets = async () => {
    setLoadingAssets(true);
    try {
      const res = await axios.get("https://open.er-api.com/v6/latest/USD");
      setExternalAssets(Object.keys(res.data.rates).map((code) => ({
        name: code, symbol: code, type: "fiat", rate: res.data.rates[code],
        image: currencyCountryMap[code] ? `https://flagcdn.com/w40/${currencyCountryMap[code]}.png` : null,
      })));
    } catch (err) { console.error("Failed to fetch fiat assets", err); }
    finally { setLoadingAssets(false); }
  };

  const fetchAssets = async () => {
    const res = await axios.get("http://localhost:5000/api/admin/assets", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setAssets(res.data);
  };

  useEffect(() => { fetchAssets(); fetchCryptoAssets(); }, []);

  const createAsset = async (e) => {
    e.preventDefault();
    await axios.post("http://localhost:5000/api/admin/assets", form, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setForm({ name: "", symbol: "", type: "crypto", network: "TRC20", minDeposit: 0, image: "" });
    fetchAssets();
  };

  const toggleAsset = async (id) => {
    await axios.patch(`http://localhost:5000/api/admin/assets/${id}/toggle`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchAssets();
  };

  const filteredExternal = externalAssets.filter((a) =>
    a.name.toLowerCase().includes(assetSearch.toLowerCase()) ||
    a.symbol.toLowerCase().includes(assetSearch.toLowerCase())
  );

  const filteredAssets = assets.filter((a) =>
    a.name?.toLowerCase().includes(tableSearch.toLowerCase()) ||
    a.symbol?.toLowerCase().includes(tableSearch.toLowerCase())
  );

  const editAsset = (asset) => { setEditAssetData(asset); setEditModalOpen(true); };
  const handleEditChange = (e) => setEditAssetData({ ...editAssetData, [e.target.name]: e.target.value });

  const handleUpdateAsset = async () => {
    try {
      await axios.put(`http://localhost:5000/api/assets/${editAssetData._id}`, editAssetData);
      setAssets((prev) => prev.map((a) => a._id === editAssetData._id ? editAssetData : a));
      setEditModalOpen(false);
    } catch (error) { console.error("Update failed", error); }
  };

  const deleteAsset = async (id) => {
    if (!window.confirm("Are you sure you want to delete this asset?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/assets/${id}`);
      setAssets((prev) => prev.filter((a) => a._id !== id));
    } catch (error) { console.error("Delete Failed", error); }
  };

  const enabledCount = assets.filter(a => a.enabled).length;
  const cryptoCount  = assets.filter(a => a.type === "crypto").length;
  const fiatCount    = assets.filter(a => a.type === "fiat").length;

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <Coins size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 leading-tight">Asset Manager</h1>
            <p className="text-sm text-gray-400 mt-0.5">Add and control platform-supported assets</p>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon={Layers}       label="Total"   value={assets.length} />
          <StatCard icon={CheckCircle2} label="Enabled" value={enabledCount} />
          <StatCard icon={Coins}        label="Crypto"  value={cryptoCount} />
          <StatCard icon={Wallet}       label="Fiat"    value={fiatCount} />
        </div>

        {/* ── Add Asset Form ── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm ">

          {/* Card header */}
          <div className="px-5 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center gap-2">
            <Plus size={15} className="text-purple-200" />
            <div>
              <h3 className="text-white font-semibold text-sm leading-tight">Add New Asset</h3>
              <p className="text-purple-200 text-xs mt-0.5">Select and configure a new asset for the platform</p>
            </div>
          </div>

          <form onSubmit={createAsset} className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {/* Asset Type */}
              <Field label="Asset Type">
                <select
                  className={sharedInput}
                  value={form.type}
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm({ ...form, type: value });
                    if (value === "crypto") fetchCryptoAssets();
                    if (value === "fiat")   fetchFiatAssets();
                  }}
                >
                  <option value="crypto">Crypto</option>
                  <option value="fiat">Fiat</option>
                </select>
              </Field>

              {/* Select Asset Dropdown */}
              <Field label="Select Asset">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAssets(!showAssets)}
                    className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-sm bg-white flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                  >
                    {form.symbol ? (
                      <div className="flex items-center gap-2">
                        {form.image && <img src={form.image} alt={form.symbol} className="w-5 h-5 rounded-full" />}
                        <span className="text-gray-700 font-medium">{form.name}</span>
                        <span className="text-gray-400 text-xs">({form.symbol})</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Choose asset...</span>
                    )}
                    <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${showAssets ? "rotate-180" : ""}`} />
                  </button>

                  {showAssets && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                      <div className="p-2 border-b border-gray-100 relative">
                        <Search size={12} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search..."
                          value={assetSearch}
                          onChange={(e) => setAssetSearch(e.target.value)}
                          className="w-full pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-400"
                        />
                      </div>
                      <div className="max-h-52 overflow-y-auto">
                        {loadingAssets ? (
                          <div className="py-6 text-center text-xs text-gray-400">Loading assets...</div>
                        ) : filteredExternal.length === 0 ? (
                          <div className="py-6 text-center text-xs text-gray-400">No results found</div>
                        ) : filteredExternal.map((asset) => (
                          <div
                            key={asset.symbol}
                            onClick={() => {
                              const allowedNetworks = COIN_NETWORK_MAP[asset.symbol] || [];
                              setForm({ ...form, name: asset.name, symbol: asset.symbol, image: asset.image || "", network: allowedNetworks.length === 1 ? allowedNetworks[0] : "" });
                              setShowAssets(false);
                              setAssetSearch("");
                            }}
                            className="px-3 py-2.5 hover:bg-indigo-50 cursor-pointer flex items-center gap-2.5 transition-colors"
                          >
                            {asset.image && <img src={asset.image} alt={asset.symbol} className="w-5 h-5 rounded-full flex-shrink-0" />}
                            <span className="text-sm text-gray-700 flex-1">{asset.name}</span>
                            <span className="text-xs text-gray-400">{asset.symbol}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Field>

              {/* Network (crypto only) */}
              {form.type === "crypto" && (
                <Field label="Network">
                  <select
                    className={sharedInput}
                    value={form.network}
                    onChange={(e) => setForm({ ...form, network: e.target.value })}
                    required
                  >
                    <option value="">Select network</option>
                    {(COIN_NETWORK_MAP[form.symbol] || []).map((net) => (
                      <option key={net} value={net}>{NETWORK_LABELS[net]}</option>
                    ))}
                  </select>
                  {COIN_NETWORK_MAP[form.symbol]?.length === 1 && (
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <ShieldCheck size={11} /> Network auto-selected for this asset
                    </p>
                  )}
                </Field>
              )}

              {/* Min Deposit */}
              <Field label="Min Deposit">
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.minDeposit}
                  onChange={(e) => setForm({ ...form, minDeposit: e.target.value })}
                  className={sharedInput}
                />
              </Field>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-medium rounded-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Plus size={14} />
              Add Asset
            </button>
          </form>
        </div>

        {/* ── Assets Table ── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          {/* Table header */}
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Layers size={15} className="text-gray-400" />
              <div>
                <h3 className="text-sm font-semibold text-gray-700 leading-tight">Asset List</h3>
                <p className="text-xs text-gray-400 mt-0.5">{assets.length} assets configured</p>
              </div>
            </div>

            {/* Live search filter */}
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Filter assets..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="pl-8 pr-8 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-400 w-44"
              />
              {tableSearch && (
                <button onClick={() => setTableSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <X size={12} className="text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth: 480 }}>
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Asset", "Type / Network", "Min Deposit", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-14 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                          <Layers size={24} className="text-gray-300" />
                        </div>
                        <p className="text-sm text-gray-400 font-medium">No assets found</p>
                        <p className="text-xs text-gray-300">Add your first asset using the form above</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredAssets.map((a) => (
                  <tr key={a._id} className="border-t border-gray-50 hover:bg-indigo-50 transition-colors">

                    {/* Asset */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {a.image ? (
                          <img src={a.image} alt={a.name} className="w-8 h-8 rounded-full flex-shrink-0 border border-gray-100" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {a.symbol?.[0]}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-semibold text-gray-700">{a.name}</p>
                          <p className="text-xs text-gray-400">{a.symbol}</p>
                        </div>
                      </div>
                    </td>

                    {/* Type / Network */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs text-gray-500 capitalize">{a.type}</span>
                        {a.network && <NetworkBadge network={a.network} />}
                      </div>
                    </td>

                    {/* Min Deposit */}
                    <td className="px-5 py-3.5 text-xs font-medium text-gray-700">
                      ${Number(a.minDeposit).toLocaleString()}
                    </td>

                    {/* Status Toggle */}
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleAsset(a._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          a.enabled
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                        }`}
                      >
                        {a.enabled
                          ? <><CheckCircle2 size={11} /> Enabled</>
                          : <><XCircle size={11} /> Disabled</>
                        }
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => editAsset(a)}
                          className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                          title="Edit"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteAsset(a._id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Edit Modal ── */}
        {editModalOpen && (
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={(e) => e.target === e.currentTarget && setEditModalOpen(false)}
          >
            <div className="bg-white rounded-xl w-[420px] max-w-[calc(100vw-32px)] shadow-2xl overflow-hidden">

              {/* Modal header */}
              <div className="px-5 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {editAssetData?.image
                    ? <img src={editAssetData.image} alt={editAssetData.name} className="w-8 h-8 rounded-lg border border-white/20" />
                    : <div className="w-8 h-8 rounded-lg bg-white/20 text-white flex items-center justify-center text-sm font-bold">{editAssetData?.symbol?.[0]}</div>
                  }
                  <div>
                    <h2 className="text-white font-semibold text-sm leading-tight">Edit Asset</h2>
                    <p className="text-purple-200 text-xs">{editAssetData?.name} · {editAssetData?.symbol}</p>
                  </div>
                </div>
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                >
                  <X size={13} className="text-white" />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-5 space-y-4">
                <Field label="Asset Name">
                  <input
                    name="name"
                    disabled
                    value={editAssetData?.name || ""}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                  />
                </Field>

                <Field label="Symbol">
                  <input
                    name="symbol"
                    disabled
                    value={editAssetData?.symbol || ""}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-gray-200 py-2.5 px-3 text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                  />
                </Field>

                <Field label="Min Deposit">
                  <input
                    name="minDeposit"
                    type="number"
                    value={editAssetData?.minDeposit || ""}
                    onChange={handleEditChange}
                    className={sharedInput}
                  />
                </Field>
              </div>

              {/* Modal footer */}
              <div className="px-5 pb-5 flex justify-end gap-2">
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateAsset}
                  className="px-5 py-2 text-sm font-medium bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={13} />
                  Save Changes
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}

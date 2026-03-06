import React, { useEffect, useState } from "react";
import axios from "axios";

function UserTokenWallet() {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const fetchWallets = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/wallet/my-tokens", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWallets(res?.data);
      console.log("fetchWallets",res?.data)
    } catch (err) {
      console.error("Failed to fetch wallet", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        Loading wallet...
      </div>
    );
  }

  if (!wallets.length) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        No tokens found
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h2 className="text-3xl font-bold text-gray-900">My Token Wallet</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {wallets.map((wallet) => (
          <TokenCard key={wallet._id} wallet={wallet} />
        ))}
      </div>
    </div>
  );
}

const TokenCard = ({ wallet }) => {
  const { projectId, totalTokens, availableTokens, lockedTokens } = wallet;
  const availablePercent = totalTokens > 0 ? (availableTokens / totalTokens) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{projectId?.name}</h3>
          <p className="text-sm text-gray-500">{projectId?.symbol}</p>
        </div>
        <StatusBadge available={availableTokens} locked={lockedTokens} />
      </div>

      {/* Balances */}
      <div className="grid grid-cols-3 gap-4 text-sm">
        <Balance label="Total" value={totalTokens} />
        <Balance label="Available" value={availableTokens} />
        <Balance label="Locked" value={lockedTokens} />
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Available</span>
          <span>{availablePercent.toFixed(0)}%</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all"
            style={{ width: `${availablePercent}%` }}
          />
        </div>
      </div>

      {/* Optional Footer: could show USD equivalent or actions */}
      <div className="flex justify-end text-xs text-gray-400 mt-2 italic">
        Powered by your ICO
      </div>
    </div>
  );
};

const Balance = ({ label, value }) => (
  <div className="text-center">
    <p className="text-gray-500 text-xs">{label}</p>
    <p className="font-semibold text-gray-900 text-lg">{value}</p>
  </div>
);

const StatusBadge = ({ available, locked }) => {
  let color = "bg-gray-100 text-gray-600";
  let text = "N/A";

  if (locked > 0 && available === 0) {
    color = "bg-yellow-100 text-yellow-700";
    text = "Locked";
  } else if (available > 0) {
    color = "bg-green-100 text-green-700";
    text = "Available";
  }

  return (
    <span
      className={`px-3 py-1.5 rounded-full font-semibold text-xs ${color} flex items-center gap-2`}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          color.includes("green") ? "bg-green-600" : color.includes("yellow") ? "bg-yellow-600" : "bg-gray-400"
        }`}
      />
      {text}
    </span>
  );
};

export default UserTokenWallet;

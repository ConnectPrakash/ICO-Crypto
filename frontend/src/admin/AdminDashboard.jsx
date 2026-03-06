import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip
} from "recharts";
import axios from "axios";
import {
  Activity, CheckCircle, Coins, DollarSign,
  MessageSquare, ShieldAlert, TrendingUp, User2
} from "lucide-react";
import AdminLayout from "./AdminLayout/AdminLayout";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0, pendingKyc: 0, activeTrades: 0, revenue: 0,
    pendingTickets: 0, resolvedTickets: 0, liveTokens: 0, upcomingTokens: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentKycUsers, setRecentKycUsers] = useState([]);
  const [recentSupportTickets, setRecentSupportTickets] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/admin/recent-users");
        setRecentUsers(res.data?.stats?.recentUsers || []);
        setRecentKycUsers(res.data?.stats?.recentKycUsers || []);
        setRecentSupportTickets(res?.data?.stats?.recentSupportTickets || []);
        setStats({
          totalUsers:    res?.data?.stats?.totalUsers,
          pendingKyc:    res?.data?.stats?.pendingKyc,
          activeTrades:  res?.data?.stats?.activeTrades,
          revenue:       res?.data?.stats?.revenueAgg[0]?.totalRevenue,
          pendingTickets: res?.data?.stats?.pendingTickets,
          resolvedTickets: res?.data?.stats?.resolvedTickets,
          liveTokens:    res?.data?.stats?.liveTokens,
          upcomingTokens: res?.data?.stats?.upcomingTokens,
        });
      } catch (e) { console.error(e); }
    };
    fetchData();
  }, []);

  const chartData = [
    { name: "Users",       value: stats.totalUsers },
    { name: "Pending KYC", value: stats.pendingKyc },
    { name: "Trades",      value: stats.activeTrades },
    { name: "Live Tokens", value: stats.liveTokens },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white border border-gray-200 shadow-md rounded-lg px-3 py-2 text-xs">
          <p className="text-gray-400 mb-0.5">{label}</p>
          <p className="font-semibold text-indigo-600">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <AdminLayout>

      {/* ── Header ──────────────────────────────── */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">Platform analytics & real-time overview</p>
      </div>

      {/* ── Stat Cards ──────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard title="Total Users"       value={stats.totalUsers || 0}                  icon={<User2 size={16} />}         accent="#6366f1" />
        <StatCard title="Pending KYC"       value={stats.pendingKyc || 0}                  icon={<ShieldAlert size={16} />}   accent="#f59e0b" />
        <StatCard title="Active Trades"     value={stats.activeTrades || 0}                icon={<Activity size={16} />}      accent="#3b82f6" />
        <StatCard title="Revenue (USDT)"    value={(stats.revenue || 0).toLocaleString()}  icon={<DollarSign size={16} />}    accent="#10b981" />
        <StatCard title="Tickets Pending"   value={stats.pendingTickets || 0}              icon={<MessageSquare size={16} />} accent="#ef4444" />
        <StatCard title="Purchased Tokens"  value={stats.upcomingTokens || 0}              icon={<Coins size={16} />}         accent="#8b5cf6" />
        <StatCard title="Live Tokens"       value={stats.liveTokens || 0}                  icon={<TrendingUp size={16} />}    accent="#6366f1" />
        <StatCard title="Tickets Resolved"  value={stats.resolvedTickets || 0}             icon={<CheckCircle size={16} />}   accent="#10b981" />
      </div>

      {/* ── Chart + System Status ───────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">

        {/* Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-0.5">Platform Overview</h3>
          <p className="text-xs text-gray-400 mb-4">Users, KYC & trading activity</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barCategoryGap="40%">
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.04)" }} />
              <Bar dataKey="value" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* System Status */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">System Status</h3>
          <p className="text-xs text-gray-400 mb-4">Live service health</p>
          <div className="flex-1 space-y-3">
            {["User Onboarding", "KYC Verification", "Token Sale", "Trade Engine", "Support Gateway"].map((svc) => (
              <div key={svc} className="flex items-center justify-between py-1 border-b border-gray-50 last:border-0">
                <span className="text-xs text-gray-600">{svc}</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-emerald-500 font-medium">Online</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── KYC + Support ───────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

        {/* KYC Table */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Recent KYC Submissions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">User</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Email</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Date</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentKycUsers.length > 0 ? recentKycUsers.map((ele) => (
                  <tr key={ele._id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-medium text-gray-700">{ele.fullName}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 hidden sm:table-cell">{ele.email}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{new Date(ele.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={ele.status} /></td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-xs text-gray-400">No recent KYC submissions</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Support Tickets */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Recent Support Tickets</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Ticket ID</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">User</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Date</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSupportTickets.length > 0 ? recentSupportTickets.map((ele) => (
                  <tr key={ele._id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-400 max-w-[90px] truncate">{ele._id}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 hidden sm:table-cell">{ele.fullName}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{new Date(ele.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><TicketBadge status={ele.status} /></td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-xs text-gray-400">No recent tickets</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Recent Users ─────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Recent Users</h3>
          <span className="text-xs text-gray-400">{recentUsers?.length || 0} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: 520 }}>
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">User</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Email</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">KYC</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers?.map((user) => (
                <tr key={user.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {user?.profileImage ? (
                        <img
                          src={`http://localhost:5000/${user.profileImage}`}
                          alt={user.fullName}
                          className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                          {(user.fullName || "U")[0].toUpperCase()}
                        </div>
                      )}
                      <span className="text-xs font-medium text-gray-700">{user.fullName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{user.email}</td>
                  <td className="px-4 py-3"><StatusBadge status={user.kycStatus} /></td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </AdminLayout>
  );
}

/* ─── StatCard ───────────────────────────────────────────────────────────── */
const StatCard = ({ title, value, icon, accent }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow duration-150">
    <div className="flex items-center justify-between mb-3">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: `${accent}15`, color: accent }}
      >
        {icon}
      </div>
    </div>
    <p className="text-xl sm:text-2xl font-bold text-gray-800 leading-none mb-1">{value}</p>
    <p className="text-xs text-gray-400">{title}</p>
  </div>
);

/* ─── Badges ─────────────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const map = {
    pending:  "bg-amber-50 text-amber-600",
    approved: "bg-emerald-50 text-emerald-600",
    rejected: "bg-red-50 text-red-500",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {(status || "—").charAt(0).toUpperCase() + (status || "—").slice(1)}
    </span>
  );
};

const TicketBadge = ({ status }) => {
  const map = {
    pending: "bg-amber-50 text-amber-600",
    closed:  "bg-emerald-50 text-emerald-600",
    open:    "bg-blue-50 text-blue-500",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {(status || "—").charAt(0).toUpperCase() + (status || "—").slice(1)}
    </span>
  );
};

export default AdminDashboard;

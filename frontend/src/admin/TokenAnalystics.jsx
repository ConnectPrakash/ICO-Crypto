import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout/AdminLayout';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import TokenStatusCharts from './TokenStatusCharts';
import { TrendingUp, Clock, Zap, XCircle, DollarSign, ArrowUpRight } from 'lucide-react';

function TokenAnalystics() {
  const [tokens, setTokens] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTokenData = async () => {
      try {
        const data = await axios.get("http://localhost:5000/api/tokens/analytics");
        setTokens(data?.data?.projects || []);
        setSummary(data?.data?.summary || {});
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTokenData();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="space-y-4">
          {/* skeleton header */}
          <div className="h-7 w-48 bg-gray-100 rounded animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AdminLayout>
    );
  }

  const STAT_CARDS = [
    { title: "Total Tokens",       value: summary.totalProjects || 0,                      icon: <TrendingUp size={15} />, accent: "#6366f1", bg: "bg-indigo-50",  text: "text-indigo-600" },
    { title: "Upcoming",           value: summary.upcomingStages || 0,                     icon: <Clock size={15} />,      accent: "#3b82f6", bg: "bg-blue-50",    text: "text-blue-600"   },
    { title: "Active",             value: summary.liveStages || 0,                         icon: <Zap size={15} />,        accent: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600"},
    { title: "Ended",              value: summary.endedStages || 0,                        icon: <XCircle size={15} />,    accent: "#ef4444", bg: "bg-red-50",     text: "text-red-500"    },
    { title: "Total Raised (USDT)",value: (summary.totalRaised || 0).toLocaleString(),     icon: <DollarSign size={15} />, accent: "#8b5cf6", bg: "bg-violet-50",  text: "text-violet-600" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-4">

        {/* ── Page Header ──────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">Token Analytics</h1>
            <p className="text-xs text-gray-400 mt-0.5">Live overview of all ICO token projects and stages</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Data
          </div>
        </div>

        {/* ── Stat Cards ───────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {STAT_CARDS.map((card, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-sm hover:shadow transition-shadow">
              <div className="flex items-center justify-between mb-2.5">
                <div className={`w-7 h-7 rounded-lg ${card.bg} flex items-center justify-center flex-shrink-0`}
                  style={{ color: card.accent }}>
                  {card.icon}
                </div>
              </div>
              <p className={`text-xl font-bold leading-none mb-1 ${card.text}`}>{card.value}</p>
              <p className="text-xs text-gray-400 leading-tight">{card.title}</p>
            </div>
          ))}
        </div>

        {/* ── Charts ───────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-gray-700">Stage Distribution</h3>
              <p className="text-xs text-gray-400 mt-0.5">Breakdown of upcoming, live and ended stages</p>
            </div>
          </div>
          <div className="p-4 overflow-auto">
            <TokenStatusCharts summary={summary} />
          </div>
        </div>

        {/* ── Token Stage Table ────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Token Stage Overview</h3>
              <p className="text-xs text-purple-200 mt-0.5">Stage distribution across all projects</p>
            </div>
            <span className="text-xs text-purple-200">{tokens.length} projects</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth: 560 }}>
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 sm:px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide">Project</th>
                  <th className="px-4 sm:px-5 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wide hidden sm:table-cell">Symbol</th>
                  <th className="px-4 sm:px-5 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wide">Stages</th>
                  <th className="px-4 sm:px-5 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wide">Upcoming</th>
                  <th className="px-4 sm:px-5 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wide">Live</th>
                  <th className="px-4 sm:px-5 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wide">Ended</th>
                  <th className="px-4 sm:px-5 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wide">Detail</th>
                </tr>
              </thead>
              <tbody>
                {tokens.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <TrendingUp size={28} className="text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">No token projects found</p>
                    </td>
                  </tr>
                ) : tokens.map((project) => (
                  <tr key={project._id}
                    className="border-t border-gray-50 hover:bg-indigo-50/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/token-analystic/${project._id}`)}>

                    {/* Project */}
                    <td className="px-4 sm:px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        {project.logo ? (
                          <img src={project.logo} alt={project.name}
                            className="w-7 h-7 rounded-full object-cover flex-shrink-0 border border-gray-100" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {project.name?.[0]}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-700 truncate">{project.name}</p>
                          <p className="text-xs text-gray-400 truncate">
                            <ProjectStatusDot status={project.status} /> {project.status}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Symbol */}
                    <td className="px-4 sm:px-5 py-3 hidden sm:table-cell">
                      <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                        {project.symbol}
                      </span>
                    </td>

                    {/* Stages */}
                    <td className="px-4 sm:px-5 py-3 text-center">
                      <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-600">
                        {project.stages?.length || 0}
                      </span>
                    </td>

                    {/* Upcoming */}
                    <td className="px-4 sm:px-5 py-3 text-center">
                      <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-600">
                        {project.upcomingStages}
                      </span>
                    </td>

                    {/* Live */}
                    <td className="px-4 sm:px-5 py-3 text-center">
                      <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-600">
                        {project.liveStages}
                      </span>
                    </td>

                    {/* Ended */}
                    <td className="px-4 sm:px-5 py-3 text-center">
                      <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-500">
                        {project.endedStages}
                      </span>
                    </td>

                    {/* Detail */}
                    <td className="px-4 sm:px-5 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-indigo-500 font-medium hover:text-indigo-700 transition">
                        View <ArrowUpRight size={12} />
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}

/* ─── Project Status Dot ─────────────────────────────────────────────────── */
const ProjectStatusDot = ({ status }) => {
  const color = status === "live" ? "bg-emerald-400" : status === "upcoming" ? "bg-amber-400" : "bg-gray-300";
  return <span className={`inline-block w-1.5 h-1.5 rounded-full ${color} mr-0.5 align-middle`} />;
};

export default TokenAnalystics;

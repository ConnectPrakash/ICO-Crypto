import React, { useEffect, useState } from 'react';
import IcoCard from './IcoCard';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Radio, CheckCircle2, TrendingUp } from 'lucide-react';

const TABS = [
  { label: "Upcoming", value: "UPCOMING", icon: Clock,        desc: "Not yet started" },
  { label: "Live",     value: "LIVE",     icon: Radio,        desc: "Currently active" },
  { label: "Ended",    value: "ENDED",    icon: CheckCircle2, desc: "Completed ICOs"  },
];

function UpComingToken() {
  const { status } = useParams();
  const navigate   = useNavigate();

  const activeTab = status?.toUpperCase() || "UPCOMING";
  const [projects, setProjects] = useState({});
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/ico/icos");
        setProjects(res.data.projects || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const filteredProjects  = projects[activeTab] || [];
  const activeTabInfo     = TABS.find(t => t.value === activeTab) || TABS[0];
  const ActiveIcon        = activeTabInfo.icon;

  const total         = Object.values(projects).flat().length;
  const liveCount     = (projects["LIVE"]     || []).length;
  const upcomingCount = (projects["UPCOMING"] || []).length;
  const endedCount    = (projects["ENDED"]    || []).length;

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading ICO Tokens…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════════════════════════
          HERO BANNER
      ══════════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 overflow-hidden">
        {/* decorative blobs */}
        <div className="absolute -top-16 -right-16 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-white/[0.04] pointer-events-none" />
        <div className="absolute top-8 right-1/4 w-36 h-36 rounded-full bg-white/[0.06] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-8 py-12 md:py-16
                        flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          {/* left */}
          <div>
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20
                            flex items-center justify-center text-white mb-4">
              <TrendingUp size={22} />
            </div>
            <h1 className="font-bold text-3xl md:text-4xl text-white tracking-tight leading-snug">
              ICO Token Explorer
            </h1>
            <p className="mt-3 text-white/60 text-sm md:text-base max-w-md leading-relaxed">
              Discover upcoming, live, and completed token sales.
              Invest in the next big opportunity before it's gone.
            </p>
          </div>

          {/* stat chips */}
          <div className="flex gap-3 flex-wrap shrink-0">
            {[
              { val: total,         lbl: "Total ICOs"           },
              { val: liveCount,     lbl: "Live Now",  green: true },
              { val: upcomingCount, lbl: "Upcoming"             },
              { val: endedCount,    lbl: "Ended"                },
            ].map(({ val, lbl, green }) => (
              <div
                key={lbl}
                className="bg-white/10 border border-white/20 backdrop-blur-sm
                           rounded-xl px-5 py-3 text-center min-w-[88px]"
              >
                <span className={`block font-bold text-xl leading-none
                  ${green ? "text-emerald-300" : "text-white"}`}>
                  {val}
                </span>
                <span className="block text-[11px] text-white/55 uppercase tracking-widest mt-1.5">
                  {lbl}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
          MAIN (pulls up over hero)
      ══════════════════════════════════ */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 pb-20 relative z-10">

        {/* ── TABS PILL ── */}
        <div className="bg-white rounded-2xl shadow-xl shadow-indigo-900/10 border border-gray-200
                        p-2 inline-flex gap-1.5 mb-8 overflow-x-auto max-w-full">
          {TABS.map((tab) => {
            const TabIcon  = tab.icon;
            const isActive = activeTab === tab.value;
            const count    = (projects[tab.value] || []).length;

            return (
              <button
                key={tab.value}
                onClick={() => navigate(`/user/tokens/${tab.value.toLowerCase()}`)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold
                            whitespace-nowrap transition-all duration-200 cursor-pointer
                  ${isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                    : "text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                  }`}
              >
                {/* pulsing dot — only on Live tab when active */}
                {isActive && tab.value === "LIVE" && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                  </span>
                )}
                <TabIcon size={15} />
                {tab.label}
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full
                  ${isActive
                    ? "bg-white/20 text-white"
                    : "bg-indigo-100 text-indigo-600"
                  }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── SECTION HEADER ── */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <ActiveIcon size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-none">
                {activeTabInfo.label} Tokens
              </h2>
              <p className="text-xs text-gray-400 mt-1">{activeTabInfo.desc}</p>
            </div>
          </div>
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200
                           text-xs font-semibold px-3 py-1.5 rounded-full">
            {filteredProjects.length} Project{filteredProjects.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* ── GRID ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, i) => (
              <div
                key={project._id}
                className="animate-fadeUp"
                style={{ animationDelay: `${i * 55}ms`, animationFillMode: "both" }}
              >
                <IcoCard project={project} />
              </div>
            ))
          ) : (
            /* ── EMPTY STATE ── */
            <div className="col-span-full flex flex-col items-center justify-center
                            py-20 bg-white rounded-2xl border-2 border-dashed border-indigo-200">
              <img
                src="/assets/no-token-available.png"
                alt="No data"
                className="w-full max-w-[260px] opacity-60 mb-6"
              />
              <p className="text-base font-semibold text-gray-600">
                No {activeTabInfo.label} Tokens
              </p>
              <p className="text-sm text-gray-400 mt-1 text-center max-w-xs">
                There are no {activeTabInfo.label.toLowerCase()} ICOs right now.
                Check back soon.
              </p>
              {activeTab !== "LIVE" && (
                <button
                  onClick={() => navigate("/user/tokens/live")}
                  className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700
                             text-white text-sm font-semibold rounded-xl
                             transition-colors cursor-pointer"
                >
                  Browse Live Tokens
                </button>
              )}
            </div>
          )}
        </div>

      </main>

      {/* fadeUp keyframe */}
      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(14px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .animate-fadeUp { animation: fadeUp .38s ease both; }
      `}</style>

    </div>
  );
}

export default UpComingToken;
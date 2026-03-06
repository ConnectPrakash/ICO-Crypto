import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout/AdminLayout';
import {
  MessageCircle, Clock, CheckCircle2, XCircle,
  ChevronRight, Search, SlidersHorizontal, RefreshCw,
  Inbox, ExternalLink, Calendar, Tag, User
} from 'lucide-react';

function AdminSupport() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchTickets = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await axios.get('http://localhost:5000/api/support/tickets/all');
      setTickets(res.data.tickets || []);
    } catch (error) {
      console.error('Failed to fetch tickets', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchTickets(); }, []);

  const openCount    = tickets.filter(t => t.status === 'open').length;
  const pendingCount = tickets.filter(t => t.status === 'pending').length;
  const closedCount  = tickets.filter(t => t.status === 'closed').length;

  const handleDiscussion = async (ticketId) => {
    try {
      await axios.patch(`http://localhost:5000/api/support/tickets/discussion/${ticketId}`);
      navigate(`/admin/support/${ticketId}`);
    } catch (error) {
      console.error('handleDiscussion', error);
    }
  };

  const filtered = tickets.filter(t => {
    const matchSearch =
      t?.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      t?.subject?.toLowerCase().includes(search.toLowerCase()) ||
      t?.category?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .sp { font-family: 'Plus Jakarta Sans', sans-serif; color: #111827; }
        .sp * { box-sizing: border-box; }

        /* Fade in */
        @keyframes sp-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sp-f0 { animation: sp-up .3s ease both; }
        .sp-f1 { animation: sp-up .3s .07s ease both; }
        .sp-f2 { animation: sp-up .3s .14s ease both; }
        .sp-f3 { animation: sp-up .3s .21s ease both; }

        /* Stat card */
        .sp-stat {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 14px;
          padding: 20px 22px;
          display: flex; align-items: center; justify-content: space-between;
          transition: box-shadow .18s, transform .18s;
          cursor: default;
        }
        .sp-stat:hover {
          box-shadow: 0 6px 24px rgba(0,0,0,0.07);
          transform: translateY(-2px);
        }
        .sp-stat-val {
          font-size: 28px; font-weight: 800; line-height: 1;
          margin-bottom: 4px;
        }
        .sp-stat-lbl {
          font-size: 12.5px; font-weight: 500; color: #9ca3af;
        }
        .sp-stat-icon {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        /* Search / filter bar */
        .sp-bar {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 12px;
          padding: 12px 16px;
          display: flex; align-items: center; gap: 12px;
          flex-wrap: wrap;
        }
        .sp-search-wrap {
          flex: 1; min-width: 180px;
          display: flex; align-items: center; gap: 8px;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 8px 12px;
        }
        .sp-search-wrap:focus-within {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
        }
        .sp-search-input {
          border: none; background: none; outline: none;
          font-size: 13px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; width: 100%;
        }
        .sp-search-input::placeholder { color: #9ca3af; }

        /* Filter pills */
        .sp-pill {
          padding: 7px 14px; border-radius: 8px; cursor: pointer;
          font-size: 12.5px; font-weight: 600; border: 1px solid transparent;
          transition: all .15s; background: none;
          font-family: 'Plus Jakarta Sans', sans-serif;
          white-space: nowrap;
        }
        .sp-pill:hover { background: #f3f4f6; }
        .sp-pill.active-all    { background: #f3f4f6; color: #374151; border-color: #e5e7eb; }
        .sp-pill.active-open   { background: #f0fdf4; color: #16a34a; border-color: #bbf7d0; }
        .sp-pill.active-pending{ background: #fefce8; color: #ca8a04; border-color: #fde68a; }
        .sp-pill.active-closed { background: #fef2f2; color: #dc2626; border-color: #fecaca; }

        /* Table container */
        .sp-table-wrap {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 14px;
          overflow: hidden;
        }

        /* Table */
        .sp-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .sp-table thead {
          background: #fafafa;
          border-bottom: 1px solid #f0f0f0;
        }
        .sp-table th {
          padding: 11px 16px;
          font-size: 11px; font-weight: 700;
          text-transform: uppercase; letter-spacing: .07em;
          color: #9ca3af; text-align: left; white-space: nowrap;
        }
        .sp-table th:last-child { text-align: right; }
        .sp-table td {
          padding: 13px 16px;
          border-bottom: 1px solid #f9fafb;
          vertical-align: middle;
        }
        .sp-table tbody tr:last-child td { border-bottom: none; }
        .sp-table tbody tr {
          transition: background .12s;
        }
        .sp-table tbody tr:hover { background: #fafafa; }

        /* Avatar */
        .sp-avatar {
          width: 32px; height: 32px; border-radius: 8px;
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          color: #fff; font-size: 12px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        /* Badge */
        .sp-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 11.5px; font-weight: 600;
        }
        .sp-badge-dot {
          width: 5px; height: 5px; border-radius: 50%;
        }
        .badge-open    { background: #f0fdf4; color: #16a34a; }
        .badge-pending { background: #fefce8; color: #ca8a04; }
        .badge-closed  { background: #fef2f2; color: #dc2626; }
        .dot-open    { background: #22c55e; }
        .dot-pending { background: #eab308; }
        .dot-closed  { background: #ef4444; }

        /* View btn */
        .sp-view-btn {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 7px 14px; border-radius: 8px; cursor: pointer;
          font-size: 12.5px; font-weight: 600; border: none;
          background: #f5f3ff; color: #7c3aed;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: background .15s, box-shadow .15s;
        }
        .sp-view-btn:hover {
          background: #ede9fe;
          box-shadow: 0 2px 8px rgba(124,58,237,0.15);
        }

        /* Refresh btn */
        .sp-refresh-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 14px; border-radius: 8px; cursor: pointer;
          font-size: 12.5px; font-weight: 600;
          border: 1px solid #e5e7eb;
          background: #fff; color: #6b7280;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s; white-space: nowrap;
        }
        .sp-refresh-btn:hover { border-color: #7c3aed; color: #7c3aed; background: #faf5ff; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .spinning { animation: spin .7s linear infinite; }

        /* Empty state */
        .sp-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 56px 20px; gap: 10px;
        }
        .sp-empty-icon {
          width: 56px; height: 56px; border-radius: 16px;
          background: #f3f4f6;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 4px;
        }

        /* Loading skeleton */
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .sp-skeleton {
          height: 14px; border-radius: 6px;
          background: linear-gradient(90deg, #f3f4f6 25%, #e9ebee 50%, #f3f4f6 75%);
          background-size: 400px 100%;
          animation: shimmer 1.3s infinite;
        }

        /* Scrollable on small screens */
        .sp-table-scroll { overflow-x: auto; }
        .sp-table-scroll::-webkit-scrollbar { height: 4px; }
        .sp-table-scroll::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }

        /* Stats grid */
        .sp-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        @media (max-width: 900px) {
          .sp-stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .sp-stats-grid { grid-template-columns: 1fr 1fr; }
        }

        /* Category chip */
        .sp-cat {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 8px; border-radius: 5px;
          font-size: 11.5px; font-weight: 600;
          background: #f3f4f6; color: #6b7280;
          white-space: nowrap;
        }
      `}</style>

      <div className="sp">

        {/* ── PAGE HEADER ── */}
        <div className="sp-f0" style={{ marginBottom: 22, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Support Tickets</h1>
            <p style={{ fontSize: 13, color: '#9ca3af', margin: '5px 0 0' }}>
              Monitor and respond to user support requests.
            </p>
          </div>
          <button
            className="sp-refresh-btn"
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} className={refreshing ? 'spinning' : ''} />
            Refresh
          </button>
        </div>

        {/* ── STAT CARDS ── */}
        <div className="sp-stats-grid sp-f1">

          <div className="sp-stat">
            <div>
              <div className="sp-stat-val" style={{ color: '#111827' }}>{tickets.length}</div>
              <div className="sp-stat-lbl">Total Tickets</div>
            </div>
            <div className="sp-stat-icon" style={{ background: '#f3f4f6' }}>
              <MessageCircle size={20} color="#6b7280" />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-val" style={{ color: '#16a34a' }}>{openCount}</div>
              <div className="sp-stat-lbl">Open</div>
            </div>
            <div className="sp-stat-icon" style={{ background: '#f0fdf4' }}>
              <CheckCircle2 size={20} color="#16a34a" />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-val" style={{ color: '#ca8a04' }}>{pendingCount}</div>
              <div className="sp-stat-lbl">In Discussion</div>
            </div>
            <div className="sp-stat-icon" style={{ background: '#fefce8' }}>
              <Clock size={20} color="#ca8a04" />
            </div>
          </div>

          <div className="sp-stat">
            <div>
              <div className="sp-stat-val" style={{ color: '#dc2626' }}>{closedCount}</div>
              <div className="sp-stat-lbl">Resolved</div>
            </div>
            <div className="sp-stat-icon" style={{ background: '#fef2f2' }}>
              <XCircle size={20} color="#dc2626" />
            </div>
          </div>
        </div>

        {/* ── SEARCH + FILTER BAR ── */}
        <div className="sp-bar sp-f2" style={{ marginTop: 18 }}>
          <div className="sp-search-wrap">
            <Search size={14} color="#9ca3af" />
            <input
              className="sp-search-input"
              placeholder="Search by name, subject or category..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <SlidersHorizontal size={14} color="#9ca3af" style={{ flexShrink: 0 }} />
            {['all', 'open', 'pending', 'closed'].map(s => (
              <button
                key={s}
                className={`sp-pill${filterStatus === s ? ` active-${s}` : ''}`}
                onClick={() => setFilterStatus(s)}
              >
                {s === 'all' ? 'All' : s === 'pending' ? 'In Discussion' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ── TICKETS TABLE ── */}
        <div className="sp-table-wrap sp-f3" style={{ marginTop: 16 }}>

          {/* Table header row */}
          <div style={{
            padding: '14px 18px 12px',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#374151' }}>
              Tickets
              <span style={{
                marginLeft: 8, padding: '2px 8px',
                borderRadius: 20, background: '#f3f4f6',
                fontSize: 11.5, fontWeight: 600, color: '#6b7280'
              }}>{filtered.length}</span>
            </span>
            {search || filterStatus !== 'all' ? (
              <button
                onClick={() => { setSearch(''); setFilterStatus('all'); }}
                style={{
                  fontSize: 12, color: '#7c3aed', background: 'none',
                  border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600
                }}
              >
                Clear filters
              </button>
            ) : null}
          </div>

          {loading ? (
            <div style={{ padding: '20px 18px' }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 18, alignItems: 'center' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f3f4f6', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="sp-skeleton" style={{ width: '55%' }} />
                    <div className="sp-skeleton" style={{ width: '35%', height: 10 }} />
                  </div>
                  <div className="sp-skeleton" style={{ width: 60, height: 22, borderRadius: 20 }} />
                  <div className="sp-skeleton" style={{ width: 56, height: 30, borderRadius: 8 }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="sp-empty">
              <div className="sp-empty-icon">
                <Inbox size={26} color="#9ca3af" />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#374151' }}>No tickets found</div>
              <div style={{ fontSize: 13, color: '#9ca3af' }}>
                {search || filterStatus !== 'all' ? 'Try adjusting your filters.' : 'Support tickets will appear here.'}
              </div>
            </div>
          ) : (
            <div className="sp-table-scroll">
              <table className="sp-table" style={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    <th><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><User size={11} />User</span></th>
                    <th>Subject</th>
                    <th><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Tag size={11} />Category</span></th>
                    <th>Status</th>
                    <th><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={11} />Date</span></th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((ticket) => (
                    <tr key={ticket._id}>

                      {/* User */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="sp-avatar">
                            {ticket?.user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <span style={{ fontWeight: 600, color: '#111827', fontSize: 13.5 }}>
                            {ticket?.user?.fullName || '—'}
                          </span>
                        </div>
                      </td>

                      {/* Subject */}
                      <td style={{ color: '#374151', fontWeight: 500, maxWidth: 220 }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ticket.subject}
                        </div>
                      </td>

                      {/* Category */}
                      <td>
                        <span className="sp-cat">
                          <Tag size={10} />
                          {ticket.category}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>

                      {/* Date */}
                      <td style={{ color: '#9ca3af', fontSize: 13, whiteSpace: 'nowrap' }}>
                        {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </td>

                      {/* Action */}
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="sp-view-btn"
                          onClick={() => handleDiscussion(ticket._id)}
                        >
                          View <ExternalLink size={12} />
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

const StatusBadge = ({ status }) => {
  const map = {
    open:    { label: 'Open',          cls: 'badge-open',    dot: 'dot-open' },
    pending: { label: 'In Discussion', cls: 'badge-pending', dot: 'dot-pending' },
    closed:  { label: 'Resolved',      cls: 'badge-closed',  dot: 'dot-closed' },
  };
  const cfg = map[status] || { label: status, cls: '', dot: '' };
  return (
    <span className={`sp-badge ${cfg.cls}`}>
      <span className={`sp-badge-dot ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export default AdminSupport;

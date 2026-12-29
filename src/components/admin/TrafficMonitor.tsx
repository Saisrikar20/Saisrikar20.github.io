'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Users,
  Eye,
  Globe,
  Smartphone,
  Compass,
  RefreshCw,
  Clock,
  Sparkles,
  Trash2,
  Download,
  Database,
  Info,
  X,
  Upload,
} from 'lucide-react';
import type { AnalyticsSummary } from '@/lib/analytics';
import { SpotlightCard } from '@/components/ui/SpotlightCard';

const BACKUP_STORAGE_KEY = 'sai_analytics_backup_v1';

/** Portfolio-themed traffic analytics dashboard backed by `/api/admin/analytics`. */
export function TrafficMonitor() {
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'all'>('all');
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showKvModal, setShowKvModal] = useState(false);
  const [hasLocalBackup, setHasLocalBackup] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const fetchData = async (selectedRange: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);

        if (json.recentHits && json.recentHits.length > 0) {
          try {
            const existingRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
            const existingHits = existingRaw ? JSON.parse(existingRaw) : [];
            const mergedMap = new Map();
            existingHits.forEach((h: { id: string }) => mergedMap.set(h.id, h));
            json.recentHits.forEach((h: { id: string }) => mergedMap.set(h.id, h));
            localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(Array.from(mergedMap.values())));
          } catch {
            // Ignore localStorage quota errors
          }
        }
      }
    } catch (err) {
      console.error('Failed to load traffic analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(range);

    try {
      const existingRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (existingRaw) {
        const parsed = JSON.parse(existingRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHasLocalBackup(true);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [range]);

  const handleDownloadBackup = () => {
    if (!data?.recentHits) return;
    const blob = new Blob([JSON.stringify(data.recentHits, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-analytics-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreFromCache = async () => {
    try {
      const existingRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!existingRaw) return;
      const parsed = JSON.parse(existingRaw);
      if (!Array.isArray(parsed) || parsed.length === 0) return;

      setRestoring(true);
      const res = await fetch('/api/admin/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: parsed }),
      });

      if (res.ok) {
        fetchData(range);
      }
    } catch (err) {
      console.error('Failed to restore analytics backup:', err);
    } finally {
      setRestoring(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all recorded analytics history and start from 0?')) return;
    await fetch('/api/admin/analytics', { method: 'DELETE' });
    try {
      localStorage.removeItem(BACKUP_STORAGE_KEY);
      setHasLocalBackup(false);
    } catch {
      // Ignore
    }
    fetchData(range);
  };

  const topReferrer = data?.referrers?.[0];

  return (
    <div className="admin-monitor">
      {/* Header & Controls */}
      <div className="admin-monitor-top">
        <div>
          <span className="admin-kicker">Telemetry · Real-Time Portfolio Analytics</span>
          <div className="admin-title-row">
            <h1>Traffic &amp; Visitor Intelligence</h1>
            <span className="admin-status-pill admin-status-pill--live">
              <span className="admin-pulse-dot" aria-hidden="true" />
              <span>Live</span>
            </span>
            <button
              type="button"
              onClick={() => setShowKvModal(true)}
              className={`admin-status-pill ${
                data?.storageProvider === 'kv' ? 'admin-status-pill--kv' : 'admin-status-pill--file'
              }`}
              title="Inspect analytics persistence status"
            >
              <Database size={11} />
              <span>{data?.storageProvider === 'kv' ? 'Cloud KV Persistent' : 'Local Storage'}</span>
              <Info size={10} />
            </button>
          </div>
          <p className="admin-monitor-sub">
            Aggregated views, unique sessions, acquisition channels, and post readership across all routes.
          </p>
        </div>

        <div className="admin-controls-bar">
          <div className="admin-seg" role="group" aria-label="Timeframe filter">
            {(['today', '7d', '30d', 'all'] as const).map((t) => (
              <button
                key={t}
                type="button"
                data-active={range === t ? 'true' : undefined}
                onClick={() => setRange(t)}
                className="admin-seg-btn"
              >
                {t === 'today' ? 'Today' : t === '7d' ? '7D' : t === '30d' ? '30D' : 'All'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchData(range)}
            disabled={loading}
            className="admin-pill-btn admin-pill-btn--icon"
            title="Refresh analytics"
            aria-label="Refresh analytics"
          >
            <RefreshCw size={14} style={loading ? { animation: 'spin 1s linear infinite' } : undefined} />
          </button>

          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={loading || !data?.totalViews}
            className="admin-pill-btn admin-pill-btn--icon"
            title="Download JSON backup"
            aria-label="Download JSON backup"
          >
            <Download size={14} />
          </button>

          {hasLocalBackup && (
            <button
              type="button"
              onClick={handleRestoreFromCache}
              disabled={restoring}
              className="admin-pill-btn admin-pill-btn--icon"
              title="Restore from browser cache"
              aria-label="Restore from browser cache"
            >
              <Upload size={14} />
            </button>
          )}

          <button
            type="button"
            onClick={handleClear}
            className="admin-pill-btn admin-pill-btn--icon admin-pill-btn--danger"
            title="Reset analytics history"
            aria-label="Reset analytics history"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Persistence Modal */}
      {showKvModal && (
        <div
          className="admin-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowKvModal(false);
          }}
        >
          <SpotlightCard as="div" className="admin-card admin-modal" role="dialog" aria-modal="true" aria-label="Persistence Status">
            <div className="admin-panel-head">
              <div className="admin-panel-title">
                <Database size={16} />
                <span>{data?.storageProvider === 'kv' ? 'Cloud Persistence Active' : 'Cloud Persistence Setup'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowKvModal(false)}
                className="admin-pill-btn admin-pill-btn--icon"
                aria-label="Close persistence dialog"
              >
                <X size={15} />
              </button>
            </div>

            {data?.storageProvider === 'kv' ? (
              <div className="admin-modal-body">
                <div className="admin-modal-callout">
                  <strong>Permanent Cloud Storage Connected</strong>
                  <span>
                    Analytics events are backed by Upstash Redis / Vercel KV and persist cleanly across deployments.
                  </span>
                </div>
                <span>Total events recorded: {data.totalViews.toLocaleString()}</span>
              </div>
            ) : (
              <div className="admin-modal-body">
                <p>
                  Running on local file storage. On ephemeral serverless hosts like Vercel, connect Upstash Redis / Vercel KV so traffic history persists across redeployments.
                </p>
                <div className="admin-modal-callout">
                  <strong>If you just connected Vercel KV:</strong>
                  <ol>
                    <li>Open Vercel Dashboard → Deployments.</li>
                    <li>Select your latest deployment menu.</li>
                    <li>Choose Redeploy so environment variables take effect.</li>
                  </ol>
                </div>
              </div>
            )}

            <div className="admin-modal-foot">
              <button type="button" onClick={() => setShowKvModal(false)} className="admin-primary-btn">
                Got it
              </button>
            </div>
          </SpotlightCard>
        </div>
      )}

      {/* KPI Row */}
      <div className="admin-kpi-grid">
        <SpotlightCard as="div" className="admin-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span className="admin-kpi-label">01 / Total Views</span>
            <span className="admin-kpi-icon">
              <Eye size={16} />
            </span>
          </div>
          <div className="admin-kpi-value">{loading ? '...' : (data?.totalViews || 0).toLocaleString()}</div>
          <div className="admin-kpi-foot">Recorded hits across all routes</div>
        </SpotlightCard>

        <SpotlightCard as="div" className="admin-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span className="admin-kpi-label">02 / Unique Visitors</span>
            <span className="admin-kpi-icon">
              <Users size={16} />
            </span>
          </div>
          <div className="admin-kpi-value">{loading ? '...' : (data?.uniqueVisitors || 0).toLocaleString()}</div>
          <div className="admin-kpi-foot">Deduplicated anonymized SHA-256</div>
        </SpotlightCard>

        <SpotlightCard as="div" className="admin-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span className="admin-kpi-label">03 / Today&apos;s Hits</span>
            <span className="admin-kpi-icon admin-kpi-icon--emerald">
              <Activity size={16} />
            </span>
          </div>
          <div className="admin-kpi-value">{loading ? '...' : (data?.todayViews || 0).toLocaleString()}</div>
          <div className="admin-kpi-foot">Active sessions recorded today</div>
        </SpotlightCard>

        <SpotlightCard as="div" className="admin-card admin-kpi-card">
          <div className="admin-kpi-head">
            <span className="admin-kpi-label">04 / Top Channel</span>
            <span className="admin-kpi-icon">
              <Globe size={16} />
            </span>
          </div>
          <div className="admin-kpi-value">{loading ? '...' : topReferrer?.source || 'Direct'}</div>
          <div className="admin-kpi-foot">
            {topReferrer ? `${topReferrer.percentage}% of total traffic` : 'Direct navigation'}
          </div>
        </SpotlightCard>
      </div>

      {/* Pages & Channels */}
      <div className="admin-grid-2">
        <SpotlightCard as="section" className="admin-card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">
              <Compass size={16} />
              <span>Top Visited Pages</span>
            </h2>
            <span className="admin-panel-meta">Share</span>
          </div>

          {!data?.topPages || data.topPages.length === 0 ? (
            <div className="admin-empty">No page visit records yet</div>
          ) : (
            <div className="admin-bar-list">
              {data.topPages.slice(0, 7).map((p) => (
                <div key={p.path} className="admin-bar-item">
                  <div className="admin-bar-row">
                    <span className="admin-bar-name">{p.path}</span>
                    <span className="admin-bar-metrics">
                      <span>{p.count}</span>
                      <span className="admin-bar-pct">{p.percentage}%</span>
                    </span>
                  </div>
                  <div className="admin-bar-track">
                    <div className="admin-bar-fill" style={{ width: `${p.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>

        <SpotlightCard as="section" className="admin-card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">
              <Globe size={16} />
              <span>Acquisition Channels</span>
            </h2>
            <span className="admin-panel-meta">Referrals</span>
          </div>

          {!data?.referrers || data.referrers.length === 0 ? (
            <div className="admin-empty">No referral records yet</div>
          ) : (
            <div className="admin-bar-list">
              {data.referrers.slice(0, 7).map((ref) => (
                <div key={ref.source} className="admin-bar-item">
                  <div className="admin-bar-row">
                    <span className="admin-bar-name">{ref.source}</span>
                    <span className="admin-bar-metrics">
                      <span>{ref.count}</span>
                      <span className="admin-bar-pct">{ref.percentage}%</span>
                    </span>
                  </div>
                  <div className="admin-bar-track">
                    <div className="admin-bar-fill" style={{ width: `${ref.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Devices, Browsers, Regions */}
      <div className="admin-grid-3">
        <SpotlightCard as="section" className="admin-card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">
              <Smartphone size={15} />
              <span>Device Type</span>
            </h2>
            <span className="admin-panel-meta">Share</span>
          </div>
          <div className="admin-mini-list">
            {(!data?.devices || data.devices.length === 0) && <div className="admin-empty">No device records yet</div>}
            {data?.devices?.map((d) => (
              <div key={d.device} className="admin-mini-row">
                <span>{d.device}</span>
                <span className="admin-bar-metrics">
                  <span>{d.count} hits</span>
                  <span className="admin-mini-badge">{d.percentage}%</span>
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard as="section" className="admin-card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">
              <Globe size={15} />
              <span>Browsers</span>
            </h2>
            <span className="admin-panel-meta">Share</span>
          </div>
          <div className="admin-mini-list">
            {(!data?.browsers || data.browsers.length === 0) && <div className="admin-empty">No browser records yet</div>}
            {data?.browsers?.map((b) => (
              <div key={b.browser} className="admin-mini-row">
                <span>{b.browser}</span>
                <span className="admin-bar-metrics">
                  <span>{b.count} hits</span>
                  <span className="admin-mini-badge">{b.percentage}%</span>
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard as="section" className="admin-card admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">
              <Sparkles size={15} />
              <span>Top Regions</span>
            </h2>
            <span className="admin-panel-meta">Geo</span>
          </div>
          <div className="admin-mini-list">
            {(!data?.countries || data.countries.length === 0) && <div className="admin-empty">No region records yet</div>}
            {data?.countries?.map((c) => (
              <div key={c.country} className="admin-mini-row">
                <span style={{ textTransform: 'uppercase' }}>{c.country}</span>
                <span className="admin-bar-metrics">
                  <span>{c.count} hits</span>
                  <span className="admin-mini-badge">{c.percentage}%</span>
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Live Stream */}
      <SpotlightCard as="section" className="admin-card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">
            <Clock size={16} />
            <span>Recent Visitor Activity Stream</span>
          </h2>
          <span className="admin-panel-meta">Latest 30 hits</span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Path</th>
                <th>Source</th>
                <th>Device · Browser</th>
                <th style={{ textAlign: 'right' }}>Visitor</th>
              </tr>
            </thead>
            <tbody>
              {(!data?.recentHits || data.recentHits.length === 0) && (
                <tr>
                  <td colSpan={5} className="admin-empty">
                    No visitor hits recorded yet. Real-time traffic will appear here as visitors explore the portfolio.
                  </td>
                </tr>
              )}
              {data?.recentHits?.map((hit) => {
                const date = new Date(hit.timestamp);
                const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
                return (
                  <tr key={hit.id}>
                    <td style={{ color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                      {dateStr} · {timeStr}
                    </td>
                    <td>
                      <span className="admin-path-badge">{hit.path}</span>
                    </td>
                    <td>
                      <span className="admin-source-badge">{hit.referrer}</span>
                    </td>
                    <td>
                      {hit.device} · {hit.browser}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--muted)' }}>
                      {hit.visitorHash} ({hit.country})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SpotlightCard>
    </div>
  );
}

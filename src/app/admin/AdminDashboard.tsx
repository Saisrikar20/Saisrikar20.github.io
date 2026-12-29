'use client';

import React, { useState } from 'react';
import {
  LogOut,
  ExternalLink,
  BookOpen,
  Briefcase,
  Layers,
  GraduationCap,
  Award,
  BadgeCheck,
  User,
  Settings,
  Maximize2,
  BarChart3,
  Edit3,
  LayoutGrid,
} from 'lucide-react';
import { TrafficMonitor } from '@/components/admin/TrafficMonitor';
import { AdminThemeToggle } from '@/components/admin/AdminThemeToggle';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid, path: '/keystatic' },
  { id: 'posts', label: 'Blog Posts', icon: BookOpen, path: '/keystatic/collection/posts' },
  { id: 'projects', label: 'Selected Work', icon: Briefcase, path: '/keystatic/collection/projects' },
  { id: 'skills', label: 'Skills', icon: Layers, path: '/keystatic/collection/skills' },
  { id: 'badges', label: 'Badges', icon: BadgeCheck, path: '/keystatic/collection/badges' },
  { id: 'experience', label: 'Experience', icon: Briefcase, path: '/keystatic/collection/experience' },
  { id: 'education', label: 'Education', icon: GraduationCap, path: '/keystatic/collection/education' },
  { id: 'certifications', label: 'Certifications', icon: Award, path: '/keystatic/collection/certifications' },
  { id: 'about', label: 'About Me', icon: User, path: '/keystatic/singleton/about' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/keystatic/singleton/settings' },
];

/** Admin workspace pairing theme-matched analytics telemetry with embedded Keystatic CMS editing. */
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'traffic' | 'cms'>('traffic');
  const [currentFrameUrl, setCurrentFrameUrl] = useState('/keystatic');
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      window.location.href = '/admin';
    } catch {
      window.location.href = '/admin';
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand-group">
            <a href="/" className="admin-brand-link">
              <span>Sai Srikar</span>
            </a>
            <span className="admin-brand-badge">/admin</span>

            <div className="admin-seg" role="tablist" aria-label="Admin workspace">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'traffic'}
                data-active={activeTab === 'traffic' ? 'true' : undefined}
                onClick={() => setActiveTab('traffic')}
                className="admin-seg-btn"
              >
                <BarChart3 size={13} />
                <span>Analytics</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'cms'}
                data-active={activeTab === 'cms' ? 'true' : undefined}
                onClick={() => setActiveTab('cms')}
                className="admin-seg-btn"
              >
                <Edit3 size={13} />
                <span>CMS</span>
              </button>
            </div>
          </div>

          <div className="admin-actions-row">
            <AdminThemeToggle />

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-pill-btn"
              title="Open live website"
            >
              <ExternalLink size={13} />
              <span className="admin-label-desktop">Live site</span>
            </a>

            {activeTab === 'cms' && (
              <a
                href={currentFrameUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-pill-btn admin-label-desktop"
                title="Open Keystatic fullscreen"
              >
                <Maximize2 size={13} />
                <span>Fullscreen</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="admin-pill-btn admin-pill-btn--accent"
              title="Log out"
            >
              <LogOut size={13} />
              <span className="admin-label-desktop">{loggingOut ? 'Locking...' : 'Log out'}</span>
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'cms' && (
        <nav className="admin-cms-nav" aria-label="CMS collections">
          <div className="admin-cms-nav-inner">
            <span className="admin-cms-label">Collections</span>
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = currentFrameUrl === sec.path;
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-active={isActive ? 'true' : undefined}
                  onClick={() => setCurrentFrameUrl(sec.path)}
                  className="admin-cms-chip"
                >
                  <Icon size={13} />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <main className="admin-main">
        {activeTab === 'traffic' ? (
          <TrafficMonitor />
        ) : (
          <div className="admin-cms-frame-wrap">
            <iframe
              key={currentFrameUrl}
              src={currentFrameUrl}
              title="Keystatic Content Editor"
              className="admin-cms-frame"
            />
          </div>
        )}
      </main>
    </div>
  );
}

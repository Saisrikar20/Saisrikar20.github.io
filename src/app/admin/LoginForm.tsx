'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AdminThemeToggle } from '@/components/admin/AdminThemeToggle';

/** Theme-matched admin authentication view using frosted glass surfaces and fluid theme toggle. */
export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok) {
        router.refresh();
      } else {
        setError(data.error || 'Incorrect password.');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-screen">
      <SpotlightCard as="section" className="admin-card admin-login-card" aria-label="Admin authentication">
        <div className="admin-login-top">
          <a href="/" className="admin-pill-btn">
            <ArrowLeft size={14} />
            <span>Back to portfolio</span>
          </a>
          <AdminThemeToggle />
        </div>

        <div className="admin-login-head">
          <span className="admin-kicker">
            <Shield size={13} />
            <span>Admin Portal · Private</span>
          </span>
          <h1>Control Center</h1>
          <p>Sign in to view traffic analytics and manage portfolio content.</p>
        </div>

        {error && (
          <div className="admin-error-banner" role="alert">
            <span className="admin-error-dot" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div>
            <label htmlFor="password" className="admin-field-label">
              Administrator Password
            </label>
            <div className="admin-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                autoFocus
                required
                className="admin-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="admin-eye-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="admin-primary-btn">
            {loading ? (
              <>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <span>Enter Dashboard</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </SpotlightCard>
    </main>
  );
}

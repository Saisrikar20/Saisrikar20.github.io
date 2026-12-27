'use client';

import React, { useState } from 'react';

export function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setStatus(res.ok ? 'success' : 'error');
      setFeedback(res.ok ? data.message : data.error);
      if (res.ok) setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Could not reach the server. Please try again.');
    }
  };

  return (
    <section className="newsletter" aria-labelledby="newsletter-title">
      <div>
        <h2 id="newsletter-title">Get new notes by email</h2>
        <p>Only when I publish something.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="button" disabled={status === 'loading'}>
          {status === 'loading' ? 'Subscribing' : 'Subscribe'}
        </button>
        <p role="status" data-status={status}>
          {feedback}
        </p>
      </form>
    </section>
  );
}

import React from 'react';
import type { getSettings } from '@/lib/keystatic';

export function Footer({ settings }: { settings: Awaited<ReturnType<typeof getSettings>> }) {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <div>
          <p className="wordmark">Sai Srikar</p>
          <p>Designed around curiosity. Built through engineering.</p>
        </div>
        <ul>
          <li><a href={settings.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={`mailto:${settings.email}`}>Email</a></li>
        </ul>
        <p className="footer-legal">© {new Date().getFullYear()} Sai Srikar, Chennai, India</p>
      </div>
    </footer>
  );
}

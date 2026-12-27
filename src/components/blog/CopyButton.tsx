'use client';

import React, { useEffect, useState } from 'react';

export const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}>
      <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
    </button>
  );
};

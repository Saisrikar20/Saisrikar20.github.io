import React from 'react';

// Each area (public site, admin, Keystatic) renders its own <html>, because their
// styles must not mix. This pass-through exists so app/not-found.tsx can be static.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

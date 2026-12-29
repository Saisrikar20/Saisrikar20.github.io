import type { Metadata } from 'next';
import { IBM_Plex_Mono, Outfit, Syne } from 'next/font/google';
import { ThemeRibbons } from '@/components/site/ThemeRibbons';
import './admin.css';

const sans = Outfit({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Syne({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.saisrikar.in'),
  title: 'Admin Control Center · Sai Srikar',
  description: 'Private analytics and content control portal for Sai Srikar portfolio.',
  icons: {
    icon: '/favicon.svg',
  },
  robots: {
    index: false,
    follow: false,
  },
};

const bootScript = `try{var d=document.documentElement,t=localStorage.getItem('theme');d.dataset.theme=t==='light'?'light':'dark';}catch(e){}`;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <ThemeRibbons />
        <div className="admin-root-layer">{children}</div>
      </body>
    </html>
  );
}

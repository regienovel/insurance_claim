import type { Metadata, Viewport } from 'next';
import './globals.css';
import Navigation from '@/components/shared/Navigation';
import CinematicLoader from '@/components/shared/CinematicLoader';

export const metadata: Metadata = {
  title: 'AI Claims Intelligence — Live Demo',
  description:
    'AI-powered insurance claims processing and fraud detection demo tailored for Ghana\'s insurance industry. Watch claims go from 8 days to 42 minutes.',
  openGraph: {
    title: 'AI Claims Intelligence — Live Demo',
    description:
      'See how AI transforms insurance claims processing — document scanning, damage assessment, fraud detection, and instant decisions. Built for Ghana\'s insurance professionals.',
    type: 'website',
    locale: 'en_GH',
    siteName: 'AI Claims Intelligence',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Claims Intelligence — Live Demo',
    description:
      'AI-powered insurance claims processing & fraud detection for Ghana. From 8 days to 42 minutes.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#080E1A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        <CinematicLoader>
          <Navigation />
          <main className="pt-16 min-h-screen">
            {children}
          </main>
        </CinematicLoader>
      </body>
    </html>
  );
}

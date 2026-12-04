import type { Metadata } from 'next';
import { Inter, Cinzel } from 'next/font/google';
import Header from '@/components/layout/Header';
import ConditionalLayout from '@/components/layout/ConditionalLayout';
import { KnightShowcaseProvider } from '@/context/KnightShowcaseContext';

import './globals.css';
import './refinements.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Historical Atlas — Explore World War History',
    template: '%s — Historical Atlas',
  },
  description:
    'Explore the battles, wars, campaigns, and commanders that shaped world history. An interactive atlas of military history from ancient times to the modern era.',
  keywords: [
    'history',
    'battles',
    'wars',
    'military history',
    'historical atlas',
    'world war',
    'commanders',
    'kingdoms',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${cinzel.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}catch(e){}})()` }} /></head>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <div id="admin-portal"></div>
        <KnightShowcaseProvider>
          <div className="page-wrapper">
            <Header />
            <ConditionalLayout>
              <main id="main-content" className="page-main" tabIndex={-1}>{children}</main>
            </ConditionalLayout>
          </div>
        </KnightShowcaseProvider>
      </body>
    </html>
  );
}

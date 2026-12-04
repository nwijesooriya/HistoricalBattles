"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
const links = [['/', 'Home'], ['/timeline', 'Timeline'], ['/map', 'Maps'], ['/search', 'Search']];

export default function Header() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const theme = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme ?? 'dark', () => 'dark');
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuPath(null); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menuOpen]);
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* Theme still applies when storage is unavailable. */ }
  };
  const navigation = (mobile = false) => links.map(([href, label]) => {
    const active = href === '/' ? pathname === '/' || pathname.startsWith('/region/') : pathname === href || href === '/map' && pathname === '/maps';
    return <Link href={href} key={href} className={mobile ? 'header-mobile-link' : 'header-nav-link'} aria-current={active ? 'page' : undefined} onClick={() => setMenuPath(null)}>{label}</Link>;
  });
  return <header className="header">
    <div className="header-inner">
      <Link href="/" className="header-logo" aria-label="Historical Atlas home">
        <svg className="header-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m12 4 3 8-3 8-3-8 3-8ZM4 12h16" /></svg>
        <span><span className="header-logo-title">Historical Atlas</span><span className="header-logo-subtitle">An archive of world warfare</span></span>
      </Link>
      <nav className="header-nav" aria-label="Primary navigation">{navigation()}</nav>
      <div className="header-actions">
        <Link href="/admin/login" className="header-admin-link" aria-label="Admin portal" title="Admin portal"><svg className="header-admin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 22v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3" /></svg></Link>
        <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}><span className="theme-toggle-track"><span className={`theme-toggle-thumb ${theme}`}><svg className="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{theme === 'dark' ? <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></>}</svg></span></span></button>
        <button ref={menuButton} className="header-mobile-btn" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuPath(menuOpen ? null : pathname)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={menuOpen ? 'm6 6 12 12M6 18 18 6' : 'M4 6h16M4 12h16M4 18h16'} /></svg></button>
      </div>
    </div>
    {menuOpen && <nav id="mobile-navigation" className="header-mobile-nav" aria-label="Mobile navigation">{navigation(true)}</nav>}
  </header>;
}

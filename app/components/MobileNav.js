'use client';

import { useState, useEffect } from 'react';

export default function MobileNav({ lang, dict }) {
  const [open, setOpen] = useState(false);

  // Close menu when route changes or ESC key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Prevent body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      {/* Hamburger button — only visible on mobile */}
      <button
        className="mobile-menu-btn"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
      >
        <span className={`hamburger-line ${open ? 'open' : ''}`} />
        <span className={`hamburger-line ${open ? 'open' : ''}`} />
        <span className={`hamburger-line ${open ? 'open' : ''}`} />
      </button>

      {/* Full-screen overlay menu */}
      <div className={`mobile-menu-overlay ${open ? 'visible' : ''}`} onClick={() => setOpen(false)}>
        <nav className="mobile-menu" onClick={(e) => e.stopPropagation()}>
          <p className="mobile-menu-label">MENU</p>

          <a href={`/${lang}`} className="mobile-menu-link" onClick={() => setOpen(false)}>
            {dict.nav.collection}
          </a>
          <a href={`/${lang}/contact`} className="mobile-menu-link" onClick={() => setOpen(false)}>
            {dict.nav.about}
          </a>

          <div className="mobile-menu-footer">
            <span className="mobile-menu-brand">WALLSHOP STUDIO</span>
            <div className="mobile-menu-legal">
              <a href={`/${lang}/terms`} onClick={() => setOpen(false)}>{dict.footer.terms}</a>
              <a href={`/${lang}/privacy`} onClick={() => setOpen(false)}>{dict.footer.privacy}</a>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}

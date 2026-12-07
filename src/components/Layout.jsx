import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
// useLocation is used by ScrollManager below.
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Overlays from './Overlays.jsx';
import { useLang } from '../lib/i18n.js';

/** Scroll to the top on a new page, or to #hash targets such as /support#contact. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/** Public site: header, page, footer, plus any open overlay. */
export default function Layout() {
  const lang = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <>
      <a href="#main" className="skip-link">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <ScrollManager />
      <Header lang={lang} />
      <main id="main">
        <Outlet />
      </main>
      <Footer lang={lang} />
      <Overlays />
    </>
  );
}

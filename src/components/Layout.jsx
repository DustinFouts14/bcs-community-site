import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Overlays from './Overlays.jsx';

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
  const { pathname } = useLocation();
  const lang = pathname === '/es' ? 'es' : 'en';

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

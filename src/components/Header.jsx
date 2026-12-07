import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellOff, Globe, Heart, Menu, X } from 'lucide-react';
import Button from './Button.jsx';
import { useOverlay } from '../lib/overlay.js';
import { NOTIFICATION_TYPES, notificationPrefs, signOut, unreadCount, useMember } from '../data/account.js';

const LABELS = {
  en: {
    nav: ['Events', 'Equipment', 'Catering', 'Classes', 'Home Care', 'Rides', 'Volunteer'],
    myBookings: 'My Bookings',
    signIn: 'Sign in',
    signOut: 'Sign out',
    donate: 'Donate',
    notifications: 'Notifications',
    language: 'Language',
    menu: 'Menu',
  },
  es: {
    nav: ['Eventos', 'Equipo', 'Banquetes', 'Clases', 'Cuidado en casa', 'Transporte', 'Voluntariado'],
    myBookings: 'Mis reservas',
    signIn: 'Iniciar sesión',
    signOut: 'Cerrar sesión',
    donate: 'Donar',
    notifications: 'Notificaciones',
    language: 'Idioma',
    menu: 'Menú',
  },
};

const NAV_PATHS = ['/events', '/equipment', '/catering', '/classes', '/home-care', '/rides', '/volunteer'];

/** Figma: Site Header (component 2:73). */
export default function Header({ lang = 'en' }) {
  const t = LABELS[lang];
  const { open } = useOverlay();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const member = useMember();
  const leave = () => {
    signOut();
    navigate(lang === 'es' ? '/es' : '/');
  };
  const account = member.signedIn ? (
    <Button variant="secondary" size="small" onClick={leave} aria-label={`${t.signOut} (${member.name})`}>
      {t.signOut}
    </Button>
  ) : (
    <Button to="/sign-in" variant="secondary" size="small">
      {t.signIn}
    </Button>
  );
  const [prefs] = notificationPrefs.use();
  const unread = unreadCount(prefs);
  // The bell shows as off when email and SMS are both off, or every notification type is muted.
  const allOff = (!prefs.email && !prefs.sms) || prefs.muted.length === NOTIFICATION_TYPES.length;

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const navLinks = NAV_PATHS.map((path, i) => (
    <NavLink key={path} to={path}>
      {t.nav[i]}
    </NavLink>
  ));

  return (
    <header className={`site-header site-header--${lang}`}>
      <div className="site-header__inner">
        <Link to={lang === 'es' ? '/es' : '/'} className="brand" aria-label="Best Community Service, home">
          <span className="brand__mark">
            <Heart size={20} aria-hidden="true" />
          </span>
          <span className="brand__name">Best Community Service</span>
        </Link>

        <nav className="site-nav" aria-label="Services">
          {navLinks}
        </nav>

        <div className="header-actions">
          <button type="button" className="lang-toggle" onClick={() => open('language')} aria-label={t.language}>
            <Globe size={16} aria-hidden="true" />
            EN | ES
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => open('notifications')}
            aria-label={`${t.notifications}, ${unread} ${lang === 'es' ? 'sin leer' : 'unread'}`}
          >
            {allOff ? <BellOff size={20} aria-hidden="true" /> : <Bell size={20} aria-hidden="true" />}
            {unread > 0 && <span className="icon-btn__dot" />}
          </button>
          <Link to="/my-bookings" className="header-link">
            {t.myBookings}
          </Link>
          {account}
          <Button to="/donate" variant="accent" size="small">
            {t.donate}
          </Button>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={t.menu}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div id="mobile-nav" className="mobile-nav" hidden={!menuOpen}>
        <nav aria-label="Services">
          {navLinks}
          <NavLink to="/my-bookings">{t.myBookings}</NavLink>
        </nav>
        <div className="row">
          {account}
          <Button to="/donate" variant="accent" size="small">
            {t.donate}
          </Button>
        </div>
      </div>
    </header>
  );
}

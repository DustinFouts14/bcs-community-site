import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChartColumn,
  Download,
  Heart,
  House,
  List,
  Megaphone,
  Package,
  Car,
  User,
  Users,
} from 'lucide-react';
import { ScrollManager } from '../../components/Layout.jsx';
import { Avatar } from '../../components/ui.jsx';
import { admin, staffState } from '../../data/account.js';
import { activity, pendingRequests } from '../../data/activity.js';

// Only Dashboard and the coordination tools have frames in the prototype; the rest are shown but inactive.
const NAV = [
  [ChartColumn, 'Dashboard', '/admin', true],
  [List, 'Bookings'],
  [Package, 'Services and inventory'],
  [House, 'Care coordination', '/admin/coordination'],
  [Car, 'Ride dispatch', '/admin/coordination#dispatch'],
  [Users, 'Volunteers'],
  [User, 'Employees'],
  [Download, 'Reports'],
  [Megaphone, 'Site content', '/admin#site-content'],
];

/** Staff layout for 10.6 Admin Dashboard and 5.2/6.2 Care and Ride Coordination (no public header/footer). */
export default function AdminLayout() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [staff] = staffState.use();
  const [a] = activity.use();
  const pending = pendingRequests(a).filter((b) => !staff.reviewed.includes(b.id)).length +
    admin.reviews.filter((r) => r.title !== 'Catering quote' && !staff.reviewed.includes(r.title)).length;
  // Search across the staff tools' sample data.
  const index = [
    ...admin.reviews.map((r) => [r.title, r.meta, '/admin#reviews']),
    ...staff.inventory.map(([item, stock]) => [item, `${stock} in stock`, '/admin']),
    ...admin.caregivers.map((c) => [c.name, c.meta, '/admin/coordination']),
    ...staff.rides.map((r) => [r.trip, `${r.time} · ${r.driver}`, '/admin/coordination#dispatch']),
    ...a.upcoming.map((b) => [b.title, `${b.kind} · ${b.meta}`, '/admin#reviews']),
  ];
  const term = q.trim().toLowerCase();
  const results = term ? index.filter(([t, m]) => `${t} ${m}`.toLowerCase().includes(term)).slice(0, 8) : [];
  return (
    <div className="admin">
      <ScrollManager />
      <aside className="admin__side">
        <Link to="/" className="row" style={{ gap: 10 }}>
          <span className="brand__mark brand__mark--accent" aria-hidden="true">
            <Heart size={20} />
          </span>
          <span>
            <span className="brand__name" style={{ display: 'block', fontSize: 17 }}>
              Best Community
            </span>
            <span className="small">Staff dashboard</span>
          </span>
        </Link>
        <nav className="admin__nav" aria-label="Staff">
          {NAV.map(([Icon, label, to, end]) =>
            to && !to.includes('#') ? (
              <NavLink key={label} to={to} end={end}>
                <Icon size={18} aria-hidden="true" /> {label}
              </NavLink>
            ) : to ? (
              <Link key={label} to={to}>
                <Icon size={18} aria-hidden="true" /> {label}
              </Link>
            ) : (
              <button key={label} type="button" aria-disabled="true" title="Not part of the prototype yet">
                <Icon size={18} aria-hidden="true" /> {label}
              </button>
            ),
          )}
        </nav>
      </aside>
      <main className="admin__main" id="main">
        <div className="admin__top">
          <label className="sr-only" htmlFor="admin-search">
            Search people, bookings, items
          </label>
          <div style={{ position: 'relative', flex: 1, maxWidth: 420 }}>
            <input
              id="admin-search"
              type="search"
              className="admin__search"
              placeholder="Search people, bookings, items"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setQ('')}
              aria-controls="admin-search-results"
              aria-expanded={Boolean(term)}
              autoComplete="off"
              style={{ width: '100%' }}
            />
            {term && (
              <ul
                id="admin-search-results"
                className="plain card card--shadow"
                role="listbox"
                aria-label="Search results"
                style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 20, padding: 8 }}
              >
                {results.length === 0 && <li className="muted small" style={{ padding: 8 }}>No matches for “{q.trim()}”.</li>}
                {results.map(([t, m, to]) => (
                  <li key={`${t}-${m}`} role="option" aria-selected="false">
                    <button
                      type="button"
                      onClick={() => {
                        setQ('');
                        navigate(to);
                      }}
                      style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', padding: 8, borderRadius: 8 }}
                    >
                      <span className="strong small" style={{ display: 'block' }}>
                        {t}
                      </span>
                      <span className="muted small">{m}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="row">
            <button
              type="button"
              className="icon-btn"
              aria-label={`Needs review: ${pending}`}
              title={`${pending} ${pending === 1 ? 'item needs' : 'items need'} review`}
              onClick={() => navigate('/admin#reviews')}
            >
              <Bell size={20} />
              {pending > 0 && <span className="icon-btn__dot" />}
            </button>
            <Avatar initials={admin.initials} />
            <span className="small strong">{admin.name} · Admin</span>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}

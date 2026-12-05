import { Link, NavLink, Outlet } from 'react-router-dom';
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
import { admin } from '../../data/account.js';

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
          <input id="admin-search" type="search" className="admin__search" placeholder="Search people, bookings, items" />
          <div className="row">
            <button type="button" className="icon-btn" aria-label="Notifications">
              <Bell size={20} />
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

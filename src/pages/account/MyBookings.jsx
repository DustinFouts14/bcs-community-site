import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Globe, Mail, Phone } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Avatar, IconCircle, PageHead } from '../../components/ui.jsx';
import { NOTIFICATION_TYPES, history, member, notificationPrefs, reminderSummary, requests, upcomingBookings } from '../../data/account.js';
import { ICONS } from '../../lib/icons.js';
import { useOverlay } from '../../lib/overlay.js';

const TABS = [
  ['upcoming', `Upcoming (${upcomingBookings.length})`],
  ['history', 'History'],
  ['requests', 'Requests'],
];

/* Figma: 10.3 My Bookings. Modify and Cancel open the "Modify or cancel reservation" overlay. */
export default function MyBookings() {
  const [tab, setTab] = useState('upcoming');
  const [openDetails, setOpenDetails] = useState(null);
  const { open } = useOverlay();
  const [prefs] = notificationPrefs.use();

  return (
    <div className="container page">
      <PageHead title="My Bookings" lead="Everything you’ve booked, requested and given, in one place.">
        <Button to="/" variant="secondary">
          Book something new
        </Button>
      </PageHead>

      <div className="layout-aside layout-aside--left" style={{ gridTemplateColumns: '240px minmax(0, 1fr)' }}>
        <aside className="stack">
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <Avatar initials={member.initials} size="lg" />
            </div>
            <h2 className="card-title" style={{ marginTop: 12 }}>
              {member.name}
            </h2>
            <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: 6 }}>
              <Badge tone="teal">Client</Badge>
              <Badge tone="gold">Donor</Badge>
            </div>
            <hr className="divider" style={{ margin: '16px 0' }} />
            <ul className="plain meta-list" style={{ textAlign: 'left', color: 'var(--color-ink)' }}>
              <li>
                <Mail size={15} aria-hidden="true" /> {member.email}
              </li>
              <li>
                <Phone size={15} aria-hidden="true" /> {member.phone}
              </li>
              <li>
                <Globe size={15} aria-hidden="true" /> Prefers {member.language}
              </li>
              <li>
                {prefs.email || prefs.sms ? <Bell size={15} aria-hidden="true" /> : <BellOff size={15} aria-hidden="true" />}{' '}
                {reminderSummary(prefs)}
              </li>
              {prefs.muted.length > 0 && (
                <li className="muted small" style={{ alignItems: 'flex-start' }}>
                  <BellOff size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} /> Off:{' '}
                  {prefs.muted.map((id) => NOTIFICATION_TYPES.find((t) => t.id === id).label.toLowerCase()).join(', ')}
                </li>
              )}
            </ul>
            <Button to="/my-bookings/profile" variant="secondary" size="small" block style={{ marginTop: 16 }}>
              Edit profile
            </Button>
          </div>
          <div className="card card--warm">
            <p className="eyebrow">Monthly gift</p>
            <p className="display" style={{ fontSize: 22, margin: '8px 0 10px' }}>
              $60 on the 28th
            </p>
            <Link to="/donate/manage" className="text-link">
              Manage gift
            </Link>
          </div>
        </aside>

        <section>
          <div className="tabs" role="tablist" aria-label="Bookings">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'upcoming' && (
            <div role="tabpanel" aria-label="Upcoming bookings">
              <p className="eyebrow" style={{ margin: '18px 0 12px' }}>
                Upcoming bookings
              </p>
              <ul className="plain stack" style={{ '--stack': '12px' }}>
                {upcomingBookings.map((b) => (
                  <li key={b.title} className="card" style={{ padding: '16px 18px' }}>
                    <div className="row row--wrap" style={{ gap: 14 }}>
                      <IconCircle icon={ICONS[b.icon]} />
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <p className="eyebrow" style={{ fontSize: 11 }}>
                          {b.kind}
                        </p>
                        <p className="strong">{b.title}</p>
                        <p className="muted small">{b.meta}</p>
                      </div>
                      <Badge tone={b.status[1]}>{b.status[0]}</Badge>
                      {b.actions.includes('details') && (
                        <Button
                          variant="secondary"
                          size="small"
                          aria-expanded={openDetails === b.title}
                          onClick={() => setOpenDetails(openDetails === b.title ? null : b.title)}
                        >
                          Details
                        </Button>
                      )}
                      {b.actions.includes('modify') && (
                        <Button variant="secondary" size="small" onClick={() => open('modify')}>
                          Modify
                        </Button>
                      )}
                      {b.actions.includes('cancel') && (
                        <Button variant="ghost" size="small" onClick={() => open('modify')}>
                          Cancel
                        </Button>
                      )}
                      {b.actions.includes('quote') && (
                        <Button to="/catering/quote" variant="secondary" size="small">
                          View quote
                        </Button>
                      )}
                    </div>
                    {openDetails === b.title && (
                      <p className="muted small" style={{ margin: '12px 0 0 58px' }}>
                        {prefs.email || prefs.sms
                          ? `Reminders go out by ${[prefs.email && 'email', prefs.sms && 'text'].filter(Boolean).join(' and ')} the day before.`
                          : 'Email and text reminders are off, so check here for updates.'}{' '}
                        Need to change this? Call (515) 555-0100.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab !== 'upcoming' && (
            <div role="tabpanel" style={{ marginTop: 18 }}>
              <SimpleList rows={tab === 'history' ? history : requests} />
            </div>
          )}

          {tab === 'upcoming' && (
            <>
              <p className="eyebrow" style={{ margin: '24px 0 12px' }}>
                Recent history
              </p>
              <SimpleList rows={history} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function SimpleList({ rows }) {
  return (
    <ul className="plain card stack" style={{ '--stack': '10px', padding: '16px 18px' }}>
      {rows.map(([date, what, status]) => (
        <li key={what} className="row small">
          <span className="muted" style={{ width: 60 }}>
            {date}
          </span>
          <span style={{ flex: 1, fontSize: 15 }}>{what}</span>
          <span className="muted">{status}</span>
        </li>
      ))}
    </ul>
  );
}

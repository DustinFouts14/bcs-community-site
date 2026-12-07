import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, BellOff, CircleCheck, Globe, Mail, Phone } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Avatar, IconCircle, PageHead } from '../../components/ui.jsx';
import { NOTIFICATION_TYPES, notificationPrefs, reminderSummary, useMember } from '../../data/account.js';
import { activity, giving } from '../../data/activity.js';
import { money } from '../../lib/format.js';
import SignedOut from './SignedOut.jsx';
import { ICONS } from '../../lib/icons.js';
import { useOverlay } from '../../lib/overlay.js';
import { useT } from '../../lib/i18n.js';


/* Figma: 10.3 My Bookings. Modify and Cancel open the "Modify or cancel reservation" overlay. */
export default function MyBookings() {
  const t = useT();
  const [tab, setTab] = useState('upcoming');
  const [openDetails, setOpenDetails] = useState(null);
  const { open } = useOverlay();
  const [prefs] = notificationPrefs.use();
  const member = useMember();
  const [{ upcoming, history, requests }] = activity.use();
  const [g] = giving.use();
  const added = useLocation().state?.added;
  if (!member.signedIn) return <SignedOut what="your bookings" />;
  const TABS = [
    ['upcoming', `Upcoming (${upcoming.length})`],
    ['history', 'History'],
    ['requests', `Requests${requests.length ? ` (${requests.length})` : ''}`],
  ];
  const reminder = (b) =>
    prefs.email || prefs.sms
      ? `Reminders go out by ${[prefs.email && 'email', prefs.sms && 'text'].filter(Boolean).join(' and ')} the day before.`
      : 'Email and text reminders are off, so check here for updates.';

  return (
    <div className="container page">
      <PageHead title="My Bookings" lead="Everything you’ve booked, requested and given, in one place.">
        <Button to="/" variant="secondary">
          {t("Book something new")}
        </Button>
      </PageHead>

      <div className="layout-aside layout-aside--left" style={{ gridTemplateColumns: '240px minmax(0, 1fr)' }}>
        <aside className="stack">
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <Avatar initials={member.initials} size="lg" />
            </div>
            <h2 className="card-title" style={{ marginTop: 12 }}>
              {t(member.name)}
            </h2>
            <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: 6 }}>
              <Badge tone="teal">{t("Client")}</Badge>
              <Badge tone="gold">{t("Donor")}</Badge>
            </div>
            <hr className="divider" style={{ margin: '16px 0' }} />
            <ul className="plain meta-list" style={{ textAlign: 'left', color: 'var(--color-ink)' }}>
              <li>
                <Mail size={15} aria-hidden="true" /> {t(member.email)}
              </li>
              <li>
                <Phone size={15} aria-hidden="true" /> {t(member.phone)}
              </li>
              <li>
                <Globe size={15} aria-hidden="true" /> {t("Prefers")} {t(member.language)}
              </li>
              <li>
                {t(prefs.email || prefs.sms ? <Bell size={15} aria-hidden="true" /> : <BellOff size={15} aria-hidden="true" />)}{' '}
                {t(reminderSummary(prefs))}
              </li>
              {t(prefs.muted.length > 0 && (
                <li className="muted small" style={{ alignItems: 'flex-start' }}>
                  <BellOff size={15} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} /> {t("Off:")}{' '}
                  {prefs.muted.map((id) => NOTIFICATION_TYPES.find((type) => type.id === id).label.toLowerCase()).join(', ')}
                </li>
              ))}
            </ul>
            <Button to="/my-bookings/profile" variant="secondary" size="small" block style={{ marginTop: 16 }}>
              {t("Edit profile")}
            </Button>
          </div>
          <div className="card card--warm">
            <p className="eyebrow">{t("Monthly gift")}</p>
            {t(g.monthly ? (
              <>
                <p className="display" style={{ fontSize: 22, margin: '8px 0 10px' }}>
                  {money(g.monthly.amount).replace('.00', '')} {t("on the")} {t(g.monthly.day)}
                  {t({ 1: 'st', 15: 'th', 28: 'th' }[g.monthly.day] ?? 'th')}
                </p>
                <Link to="/donate/manage" className="text-link">
                  {t("Manage gift")}
                </Link>
              </>
            ) : (
              <>
                <p className="muted" style={{ margin: '8px 0 10px' }}>
                  {t("No monthly gift right now.")}
                </p>
                <Link to="/donate" className="text-link">
                  {t("Start a monthly gift")}
                </Link>
              </>
            ))}
          </div>
        </aside>

        <section>
          {t(added && (
            <p className="note note--success row" role="status" style={{ gap: 10, marginBottom: 16, padding: '12px 16px', borderRadius: 12, background: 'var(--color-primary-soft)' }}>
              <CircleCheck size={18} aria-hidden="true" className="text-success" /> {t(added)}
            </p>
          ))}
          <div className="tabs" role="tablist" aria-label={t("Bookings")}>
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {t(label)}
              </button>
            ))}
          </div>

          {t(tab === 'upcoming' && (
            <div role="tabpanel" aria-label={t("Upcoming bookings")}>
              <p className="eyebrow" style={{ margin: '18px 0 12px' }}>
                {t("Upcoming bookings")}
              </p>
              {t(upcoming.length === 0 && (
                <p className="card muted">
                  {t("Nothing booked yet.")} <Link to="/" className="text-link">{t("Find something to book")}</Link>
                </p>
              ))}
              <ul className="plain stack" style={{ '--stack': '12px' }}>
                {upcoming.map((b) => (
                  <li key={b.id} className="card" style={{ padding: '16px 18px' }}>
                    <div className="row row--wrap" style={{ gap: 14 }}>
                      <IconCircle icon={ICONS[b.icon]} />
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <p className="eyebrow" style={{ fontSize: 11 }}>
                          {t(b.kind)}
                        </p>
                        <p className="strong">{t(b.title)}</p>
                        <p className="muted small">{t(b.meta)}</p>
                        {t(b.confirmation && <p className="muted small">{t("Confirmation")} {t(b.confirmation)}</p>)}
                      </div>
                      <Badge tone={b.status[1]}>{t(b.status[0])}</Badge>
                      {t(b.actions.includes('details') && (
                        <Button
                          variant="secondary"
                          size="small"
                          aria-expanded={openDetails === b.id}
                          aria-label={`Details: ${b.title}`}
                          onClick={() => setOpenDetails(openDetails === b.id ? null : b.id)}
                        >
                          {t("Details")}
                        </Button>
                      ))}
                      {t(b.actions.includes('modify') && (
                        <Button variant="secondary" size="small" aria-label={`Modify ${b.title}`} onClick={() => open('modify', { booking: b.id })}>
                          {t("Modify")}
                        </Button>
                      ))}
                      {t(b.actions.includes('cancel') && (
                        <Button variant="ghost" size="small" aria-label={`Cancel ${b.title}`} onClick={() => open('modify', { booking: b.id, action: 'cancel' })}>
                          {t("Cancel")}
                        </Button>
                      ))}
                      {t(b.actions.includes('quote') && (
                        <Button to="/catering/quote" variant="secondary" size="small">
                          {t("View quote")}
                        </Button>
                      ))}
                    </div>
                    {t(openDetails === b.id && (
                      <p className="muted small" style={{ margin: '12px 0 0 58px' }}>
                        {t(b.details ? `${b.details} ` : '')}
                        {reminder(b)} {t("Need to change this? Call (515) 555-0100.")}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {t(tab !== 'upcoming' && (
            <div role="tabpanel" style={{ marginTop: 18 }}>
              <SimpleList rows={tab === 'history' ? history : requests} />
            </div>
          ))}

          {t(tab === 'upcoming' && (
            <>
              <p className="eyebrow" style={{ margin: '24px 0 12px' }}>
                {t("Recent history")}
              </p>
              <SimpleList rows={history} />
            </>
          ))}
        </section>
      </div>
    </div>
  );
}

function SimpleList({ rows }) {
  const t = useT();
  return (
    <ul className="plain card stack" style={{ '--stack': '10px', padding: '16px 18px' }}>
      {t(rows.length === 0 && <li className="muted small">{t("Nothing here yet.")}</li>)}
      {rows.map(({ date, what, status }, i) => (
        <li key={`${what}-${i}`} className="row small">
          <span className="muted" style={{ width: 60 }}>
            {t(date)}
          </span>
          <span style={{ flex: 1, fontSize: 15 }}>{t(what)}</span>
          <span className="muted">{t(status)}</span>
        </li>
      ))}
    </ul>
  );
}

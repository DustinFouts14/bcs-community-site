import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellOff, Building2, Check, CircleCheck, EyeOff, Info, Mail } from 'lucide-react';
import { BackLink, Modal, RadioCards, IconCircle, Note, Switch } from './ui.jsx';
import Button from './Button.jsx';
import { useOverlay } from '../lib/overlay.js';
import { NOTIFICATION_TYPES, deliveryLabel, notificationPrefs, visibleNotifications, useMember } from '../data/account.js';
import { activity, cancelBooking } from '../data/activity.js';
import { addDays, formatDate, TODAY } from '../lib/dates.js';
import { money } from '../lib/format.js';
import { ICONS } from '../lib/icons.js';
import { language, useLang, useT } from '../lib/i18n.js';

/** Renders whichever Figma overlay frame ?overlay= names, on top of the current page. */
export default function Overlays() {
  const { current, close } = useOverlay();
  if (current === 'notifications') return <NotificationsOverlay onClose={close} />;
  if (current === 'language') return <LanguageOverlay onClose={close} />;
  if (current === 'modify') return <ModifyBookingOverlay onClose={close} />;
  if (current === 'waitlist') return <WaitlistOverlay onClose={close} />;
  return null;
}

/* Figma: Overlay: Notifications (10.4)
 * Settings live in data/account.js notificationPrefs (saved in the browser), so turning something off
 * here also shows in the header bell, My Bookings and the profile page. */
function NotificationsOverlay({ onClose }) {
  const t = useT();
  const [prefs, setPrefs] = notificationPrefs.use();
  const [status, setStatus] = useState('');
  const items = visibleNotifications(prefs);
  const unread = items.filter((n) => n.unread).length;
  const typeLabel = (id) => NOTIFICATION_TYPES.find((type) => type.id === id).label;

  const mute = (type) => {
    setPrefs((p) => ({ muted: [...new Set([...p.muted, type])] }));
    setStatus(`${typeLabel(type)} turned off.`);
  };
  const unmute = (type) => {
    setPrefs((p) => ({ muted: p.muted.filter((m) => m !== type) }));
    setStatus(`${typeLabel(type)} turned back on.`);
  };
  const setChannel = (channel, on) => {
    setPrefs({ [channel]: on });
    setStatus(`${channel === 'email' ? 'Email notifications' : 'SMS reminders'} turned ${on ? 'on' : 'off'}.`);
  };

  return (
    <Modal label="Notifications" onClose={onClose} placement="top" size="menu" showClose={false}>
      <div style={{ marginBottom: 12 }}>
        <BackLink to="/">{t("Back to home")}</BackLink>
      </div>
      <div className="row row--between" style={{ marginBottom: 16 }}>
        <h2 className="card-title" style={{ fontSize: 20 }}>
          {t("Notifications")}
        </h2>
        <button
          type="button"
          className="text-link"
          disabled={!unread}
          onClick={() => {
            setPrefs((p) => ({ read: [...new Set([...p.read, ...items.map((n) => n.id)])] }));
            setStatus('All notifications marked read.');
          }}
        >
          {t("Mark all read")}
        </button>
      </div>

      {t(items.length === 0 && <p className="muted small" style={{ padding: '8px 14px' }}>{t("Every notification type is turned off.")}</p>)}
      <ul className="plain" style={{ display: 'grid', gap: 8 }}>
        {items.map((n) => {
          const Icon = ICONS[n.icon];
          const ViaIcon = !n.delivered.length ? EyeOff : n.delivered.includes('email') ? Mail : Bell;
          return (
            <li
              key={n.id}
              className="row"
              style={{
                alignItems: 'flex-start',
                gap: 14,
                padding: 14,
                borderRadius: 12,
                background: n.unread ? 'color-mix(in srgb, var(--color-primary-soft) 70%, white)' : 'transparent',
              }}
            >
              <span className={n.unread ? 'icon-circle icon-circle--white' : 'icon-circle'} style={n.unread ? {} : { background: 'none' }}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span style={{ flex: 1 }}>
                <span className="strong" style={{ display: 'block' }}>
                  {t(n.title)}
                  {t(n.unread && <span className="sr-only"> {t("(unread)")}</span>)}
                </span>
                <span className="muted small" style={{ display: 'block' }}>
                  {t(n.meta)}
                </span>
                <span className={`small meta ${n.delivered.length ? 'muted' : 'text-coral'}`} style={{ marginTop: 2 }}>
                  <ViaIcon size={13} aria-hidden="true" /> {t(deliveryLabel(n))}
                </span>
              </span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, flexShrink: 0 }}
                aria-label={t(`Turn off ${typeLabel(n.type).toLowerCase()}`)}
                title={t(`Turn off ${typeLabel(n.type).toLowerCase()}`)}
                onClick={() => mute(n.type)}
              >
                <BellOff size={16} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      {t(prefs.muted.length > 0 && (
        <ul className="plain" style={{ display: 'grid', gap: 6, marginTop: 10 }}>
          {prefs.muted.map((type) => (
            <li key={type} className="row row--between small" style={{ padding: '6px 14px', background: 'var(--color-surface-alt)', borderRadius: 10 }}>
              <span className="muted">
                <BellOff size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                {typeLabel(type)} {t("are off")}
              </span>
              <button type="button" className="text-link" onClick={() => unmute(type)}>
                {t("Turn back on")}
              </button>
            </li>
          ))}
        </ul>
      ))}

      <hr className="divider" style={{ margin: '16px 0 12px' }} />
      <div className="stack" style={{ '--stack': '10px' }}>
        <Switch label="Email notifications" checked={prefs.email} onChange={(on) => setChannel('email', on)} />
        <Switch label="SMS reminders" checked={prefs.sms} onChange={(on) => setChannel('sms', on)} />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {t(status)}
      </p>
    </Modal>
  );
}

/* Figma: Overlay: Language menu (0.1.2) */
function LanguageOverlay({ onClose }) {
  const t = useT();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isSpanish = useLang() === 'es';
  // The choice is saved and applies to every page. On a home page it switches between / and /es.
  const choose = (path) => {
    const lang = path === '/es' ? 'es' : 'en';
    language.set({ lang });
    if (pathname === '/' || pathname === '/es') navigate(path);
    else onClose();
  };
  const options = [
    { label: 'English', sub: 'Inglés', path: '/', selected: !isSpanish },
    { label: 'Español', sub: 'Spanish', path: '/es', selected: isSpanish },
  ];
  return (
    <Modal label="Choose a language" onClose={onClose} placement="top" size="sm" showClose={false}>
      <ul className="plain" role="listbox" aria-label={t("Language")} style={{ display: 'grid', gap: 4 }}>
        {options.map((o) => (
          <li key={o.label}>
            <button
              type="button"
              role="option"
              aria-selected={o.selected}
              onClick={() => choose(o.path)}
              className="row row--between"
              style={{
                width: '100%',
                border: 0,
                borderRadius: 10,
                padding: '12px 16px',
                textAlign: 'left',
                background: o.selected ? 'var(--color-primary-soft)' : 'transparent',
              }}
            >
              <span>
                <span className="strong" style={{ display: 'block', fontSize: 17 }}>
                  {t(o.label)}
                </span>
                <span className="muted">{t(o.sub)}</span>
              </span>
              {t(o.selected && <Check size={20} className="text-primary" aria-hidden="true" />)}
            </button>
          </li>
        ))}
      </ul>
      <div style={{ padding: '12px 16px 4px' }}>
        <BackLink to={isSpanish ? '/es' : '/'}>{t(isSpanish ? 'Volver al inicio' : 'Back to home')}</BackLink>
      </div>
    </Modal>
  );
}

/* Figma: Overlay: Modify or cancel reservation (1.2.3). Opened from My Bookings with ?booking=<id>;
 * without one it shows the prototype's Main Hall booking. */
function ModifyBookingOverlay({ onClose }) {
  const t = useT();
  const navigate = useNavigate();
  const { params } = useOverlay();
  const [{ upcoming }] = activity.use();
  const member = useMember();
  const [choice, setChoice] = useState('cancel');
  const [done, setDone] = useState(null);
  const b = upcoming.find((x) => x.id === params.get('booking')) ?? upcoming.find((x) => x.kind === 'Event space') ?? upcoming[0];

  if (done) {
    const refund = done.paid ? `A full refund of ${money(done.paid)} is on its way to Visa ending 4242.` : 'Nothing was charged, so there is nothing to refund.';
    const freed = done.date ? ` ${formatDate(done.date, { year: false })} is open again for other families.` : '';
    return (
      <Modal label="Booking cancelled" onClose={onClose}>
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <span className="icon-circle icon-circle--lg status-card__icon">
            <CircleCheck size={28} aria-hidden="true" />
          </span>
          <h2 className="display" style={{ fontSize: 28, marginTop: 16 }}>
            {t(done.kind === 'Class' ? 'Class dropped' : 'Booking cancelled')}
          </h2>
          <p className="muted" style={{ marginTop: 10 }}>
            {t(refund)}
            {t(freed)} {t(`A confirmation is on its way to ${member.email}.`)}
          </p>
          <Button onClick={onClose} style={{ marginTop: 20 }}>
            {t("Back to My Bookings")}
          </Button>
        </div>
      </Modal>
    );
  }

  if (!b) {
    return (
      <Modal label="No bookings" onClose={onClose}>
        <p className="muted">{t("You have no upcoming bookings to change.")}</p>
      </Modal>
    );
  }

  const Icon = ICONS[b.icon] ?? Building2;
  // Event space is free to cancel until 14 days before; other bookings any time before they start.
  const freeUntil = b.kind === 'Event space' && b.date ? addDays(b.date, -14) : null;
  const late = freeUntil && TODAY > freeUntil;
  const refundText = b.paid ? `Full refund of ${money(b.paid)} to Visa ending 4242.` : 'Nothing has been charged.';
  const cancelTitle = b.kind === 'Class' ? (b.waitlist ? 'Leave the waitlist' : 'Drop this class') : b.status[1] === 'gold' ? 'Withdraw this request' : 'Cancel this booking';
  return (
    <Modal label="Change or cancel your booking" onClose={onClose}>
      <h2 className="display" style={{ fontSize: 28, paddingRight: 40 }}>
        {t("Change or cancel your booking")}
      </h2>
      <div className="row card--sand" style={{ marginTop: 20, padding: 16, borderRadius: 12, gap: 14 }}>
        <IconCircle icon={Icon} />
        <span>
          <span className="strong" style={{ display: 'block' }}>
            {t(b.title)}
          </span>
          <span className="muted small">{t(b.meta)}</span>
        </span>
      </div>
      <div style={{ marginTop: 16 }}>
        <RadioCards
          name="What would you like to do?"
          cols={1}
          value={choice}
          onChange={setChoice}
          options={[
            { value: 'change', title: 'Change the date or time', desc: 'Pick a new time. Price differences are settled automatically.' },
            {
              value: 'cancel',
              title: cancelTitle,
              desc: freeUntil
                ? `${late ? 'Past the free period' : `Free until ${formatDate(freeUntil, { year: false })}`}. ${refundText}`
                : refundText,
            },
          ]}
        />
      </div>
      <div style={{ marginTop: 16 }}>
        <Note icon={Info} tone="neutral">
          {t(b.date ? 'The time slot is released right away so another family can book it.' : 'Your place is released right away for the next neighbor.')}
        </Note>
      </div>
      <div className="row row--end" style={{ marginTop: 20 }}>
        <Button variant="secondary" onClick={onClose}>
          {t("Keep booking")}
        </Button>
        {t(choice === 'cancel' ? (
          <Button onClick={() => setDone(cancelBooking(b.id))}>{t(cancelTitle)}</Button>
        ) : (
          <Button onClick={() => navigate(b.change ?? '/events/main-hall')}>{t("Pick a new time")}</Button>
        ))}
      </div>
    </Modal>
  );
}

/* Figma: Overlay: Class waitlist joined */
function WaitlistOverlay({ onClose }) {
  const t = useT();
  return (
    <Modal label="You’re on the waitlist" onClose={onClose}>
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <span className="icon-circle icon-circle--lg status-card__icon">
          <CircleCheck size={28} aria-hidden="true" />
        </span>
        <h2 className="display" style={{ fontSize: 28, marginTop: 16 }}>
          {t("You’re on the waitlist")}
        </h2>
        <p className="muted" style={{ marginTop: 10 }}>
          {t("We’ll text you as soon as a seat opens. You won’t be charged until you’re enrolled.")}
        </p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <Button to="/my-bookings">{t("View My Bookings")}</Button>
          <Button to="/classes" variant="secondary">
            {t("Browse more classes")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

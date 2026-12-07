import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellOff, Building2, Check, CircleCheck, EyeOff, Info, Mail } from 'lucide-react';
import { BackLink, Modal, RadioCards, IconCircle, Note, Switch } from './ui.jsx';
import Button from './Button.jsx';
import { useOverlay } from '../lib/overlay.js';
import { NOTIFICATION_TYPES, deliveryLabel, notificationPrefs, visibleNotifications } from '../data/account.js';
import { ICONS } from '../lib/icons.js';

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
  const [prefs, setPrefs] = notificationPrefs.use();
  const [status, setStatus] = useState('');
  const items = visibleNotifications(prefs);
  const unread = items.filter((n) => n.unread).length;
  const typeLabel = (id) => NOTIFICATION_TYPES.find((t) => t.id === id).label;

  const mute = (type) => {
    setPrefs((p) => ({ muted: [...new Set([...p.muted, type])] }));
    setStatus(`${typeLabel(type)} turned off.`);
  };
  const unmute = (type) => {
    setPrefs((p) => ({ muted: p.muted.filter((t) => t !== type) }));
    setStatus(`${typeLabel(type)} turned back on.`);
  };
  const setChannel = (channel, on) => {
    setPrefs({ [channel]: on });
    setStatus(`${channel === 'email' ? 'Email notifications' : 'SMS reminders'} turned ${on ? 'on' : 'off'}.`);
  };

  return (
    <Modal label="Notifications" onClose={onClose} placement="top" size="menu" showClose={false}>
      <div style={{ marginBottom: 12 }}>
        <BackLink to="/">Back to home</BackLink>
      </div>
      <div className="row row--between" style={{ marginBottom: 16 }}>
        <h2 className="card-title" style={{ fontSize: 20 }}>
          Notifications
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
          Mark all read
        </button>
      </div>

      {items.length === 0 && <p className="muted small" style={{ padding: '8px 14px' }}>Every notification type is turned off.</p>}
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
                  {n.title}
                  {n.unread && <span className="sr-only"> (unread)</span>}
                </span>
                <span className="muted small" style={{ display: 'block' }}>
                  {n.meta}
                </span>
                <span className={`small meta ${n.delivered.length ? 'muted' : 'text-coral'}`} style={{ marginTop: 2 }}>
                  <ViaIcon size={13} aria-hidden="true" /> {deliveryLabel(n)}
                </span>
              </span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, flexShrink: 0 }}
                aria-label={`Turn off ${typeLabel(n.type).toLowerCase()}`}
                title={`Turn off ${typeLabel(n.type).toLowerCase()}`}
                onClick={() => mute(n.type)}
              >
                <BellOff size={16} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      {prefs.muted.length > 0 && (
        <ul className="plain" style={{ display: 'grid', gap: 6, marginTop: 10 }}>
          {prefs.muted.map((type) => (
            <li key={type} className="row row--between small" style={{ padding: '6px 14px', background: 'var(--color-surface-alt)', borderRadius: 10 }}>
              <span className="muted">
                <BellOff size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                {typeLabel(type)} are off
              </span>
              <button type="button" className="text-link" onClick={() => unmute(type)}>
                Turn back on
              </button>
            </li>
          ))}
        </ul>
      )}

      <hr className="divider" style={{ margin: '16px 0 12px' }} />
      <div className="stack" style={{ '--stack': '10px' }}>
        <Switch label="Email notifications" checked={prefs.email} onChange={(on) => setChannel('email', on)} />
        <Switch label="SMS reminders" checked={prefs.sms} onChange={(on) => setChannel('sms', on)} />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </Modal>
  );
}

/* Figma: Overlay: Language menu (0.1.2) */
function LanguageOverlay({ onClose }) {
  const navigate = useNavigate();
  const isSpanish = useLocation().pathname === '/es';
  const choose = (path) => navigate(path);
  const options = [
    { label: 'English', sub: 'English', path: '/', selected: !isSpanish },
    { label: 'Español', sub: 'Spanish', path: '/es', selected: isSpanish },
  ];
  return (
    <Modal label="Choose a language" onClose={onClose} placement="top" size="sm" showClose={false}>
      <ul className="plain" role="listbox" aria-label="Language" style={{ display: 'grid', gap: 4 }}>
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
                  {o.label}
                </span>
                <span className="muted">{o.sub}</span>
              </span>
              {o.selected && <Check size={20} className="text-primary" aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ul>
      <div style={{ padding: '12px 16px 4px' }}>
        <BackLink to={isSpanish ? '/es' : '/'}>{isSpanish ? 'Volver al inicio' : 'Back to home'}</BackLink>
      </div>
    </Modal>
  );
}

/* Figma: Overlay: Modify or cancel reservation (1.2.3) */
function ModifyBookingOverlay({ onClose }) {
  const navigate = useNavigate();
  const [choice, setChoice] = useState('cancel');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <Modal label="Booking cancelled" onClose={onClose}>
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <span className="icon-circle icon-circle--lg status-card__icon">
            <CircleCheck size={28} aria-hidden="true" />
          </span>
          <h2 className="display" style={{ fontSize: 28, marginTop: 16 }}>
            Booking cancelled
          </h2>
          <p className="muted" style={{ marginTop: 10 }}>
            A full refund of $525.00 is on its way to Visa ending 4242. Sat, Nov 21 is open again for other families.
          </p>
          <Button onClick={onClose} style={{ marginTop: 20 }}>
            Back to My Bookings
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal label="Change or cancel your booking" onClose={onClose}>
      <h2 className="display" style={{ fontSize: 28, paddingRight: 40 }}>
        Change or cancel your booking
      </h2>
      <div className="row card--sand" style={{ marginTop: 20, padding: 16, borderRadius: 12, gap: 14 }}>
        <IconCircle icon={Building2} />
        <span>
          <span className="strong" style={{ display: 'block' }}>
            Main Hall
          </span>
          <span className="muted small">Sat, Nov 21 · 4:00 PM to 11:00 PM · Paid $525</span>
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
            { value: 'cancel', title: 'Cancel this booking', desc: 'Free until Sat, Nov 7. Full refund of $525.00 to Visa ending 4242.' },
          ]}
        />
      </div>
      <div style={{ marginTop: 16 }}>
        <Note icon={Info} tone="neutral">
          The time slot is released right away so another family can book it.
        </Note>
      </div>
      <div className="row row--end" style={{ marginTop: 20 }}>
        <Button variant="secondary" onClick={onClose}>
          Keep booking
        </Button>
        {choice === 'cancel' ? (
          <Button onClick={() => setDone(true)}>Cancel booking</Button>
        ) : (
          <Button onClick={() => navigate('/events/main-hall')}>Pick a new time</Button>
        )}
      </div>
    </Modal>
  );
}

/* Figma: Overlay: Class waitlist joined */
function WaitlistOverlay({ onClose }) {
  return (
    <Modal label="You’re on the waitlist" onClose={onClose}>
      <div style={{ textAlign: 'center', padding: '8px 0' }}>
        <span className="icon-circle icon-circle--lg status-card__icon">
          <CircleCheck size={28} aria-hidden="true" />
        </span>
        <h2 className="display" style={{ fontSize: 28, marginTop: 16 }}>
          You’re on the waitlist
        </h2>
        <p className="muted" style={{ marginTop: 10 }}>
          We’ll text you as soon as a seat opens. You won’t be charged until you’re enrolled.
        </p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <Button to="/my-bookings">View My Bookings</Button>
          <Button to="/classes" variant="secondary">
            Browse more classes
          </Button>
        </div>
      </div>
    </Modal>
  );
}

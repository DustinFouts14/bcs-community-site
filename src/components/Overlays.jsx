import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Building2, Check, CircleCheck, Info, Mail } from 'lucide-react';
import { BackLink, Modal, RadioCards, IconCircle, Note } from './ui.jsx';
import Button from './Button.jsx';
import { useOverlay } from '../lib/overlay.js';
import { notifications } from '../data/account.js';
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

/* Figma: Overlay: Notifications (10.4) */
function NotificationsOverlay({ onClose }) {
  const [items, setItems] = useState(notifications);
  return (
    <Modal label="Notifications" onClose={onClose} placement="top" size="menu" showClose={false}>
      <div style={{ marginBottom: 12 }}>
        <BackLink to="/">Back to home</BackLink>
      </div>
      <div className="row row--between" style={{ marginBottom: 16 }}>
        <h2 className="card-title" style={{ fontSize: 20 }}>
          Notifications
        </h2>
        <button type="button" className="text-link" onClick={() => setItems(items.map((n) => ({ ...n, unread: false })))}>
          Mark all read
        </button>
      </div>
      <ul className="plain" style={{ display: 'grid', gap: 8 }}>
        {items.map((n) => {
          const Icon = ICONS[n.icon];
          const ViaIcon = n.via === 'SMS' ? Bell : Mail;
          return (
            <li
              key={n.title}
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
              <span>
                <span className="strong" style={{ display: 'block' }}>
                  {n.title}
                  {n.unread && <span className="sr-only"> (unread)</span>}
                </span>
                <span className="muted small" style={{ display: 'block' }}>
                  {n.meta}
                </span>
                <span className="muted small meta" style={{ marginTop: 2 }}>
                  <ViaIcon size={13} aria-hidden="true" /> Sent by {n.via}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <hr className="divider" style={{ margin: '16px 0 12px' }} />
      <div className="lines">
        <div className="line">
          <span>Email notifications</span>
          <span className="text-success strong">On</span>
        </div>
        <div className="line">
          <span>SMS reminders</span>
          <span className="text-success strong">On</span>
        </div>
      </div>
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

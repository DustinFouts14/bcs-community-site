import { useNavigate, useParams } from 'react-router-dom';
import { Bell, CalendarDays, Image, ListOrdered, Mail, MapPin } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Avatar, BackLink, Card, Checkbox, Note, Photo } from '../../components/ui.jsx';
import { getClass, isFull } from '../../data/classes.js';
import { member } from '../../data/account.js';
import { useOverlay } from '../../lib/overlay.js';
import NotFound from '../NotFound.jsx';

const TONES = { Spanish: 'teal', 'Arts and crafts': 'coral', Painting: 'gold' };

/* Figma: the nine "4.2 Class Registration: ..." frames. One template, data in data/classes.js.
 * Full class -> "Join the waitlist" opens the waitlist overlay.
 * Free class -> "Complete registration" goes to its success page.
 * Paid class -> "Continue to payment" goes to its checkout. */
export default function ClassRegistration() {
  const c = getClass(useParams().slug);
  const navigate = useNavigate();
  const { open } = useOverlay();
  if (!c) return <NotFound />;

  const full = isFull(c);

  const submit = (e) => {
    e.preventDefault();
    if (full) open('waitlist');
    else if (c.price === 0) navigate(`/success/class-${c.slug}`);
    else navigate(`/checkout/class-${c.slug}`);
  };

  return (
    <div className="container page">
      <BackLink to="/classes">Back to classes</BackLink>

      <div className="class-hero">
        <Photo icon={Image} tone={TONES[c.type]} label="" height={100} />
        <div>
          <div className="row" style={{ gap: 6 }}>
            <Badge tone="teal">{c.type}</Badge>
            <Badge tone="teal">{c.level}</Badge>
          </div>
          <h1 className="display class-hero__title">{c.title}</h1>
          <div className="meta-inline">
            <span className="meta">
              <CalendarDays size={15} aria-hidden="true" /> {c.when}
            </span>
            <span className="meta">
              <MapPin size={15} aria-hidden="true" /> {c.room}
            </span>
          </div>
        </div>
      </div>

      <div className="layout-aside">
        <div className="stack">
          <Card title="About this class">
            <p className="muted">{c.about}</p>
            <div className="row" style={{ marginTop: 16 }}>
              <Avatar initials={c.initials} />
              <span>
                <span className="strong" style={{ display: 'block' }}>
                  {c.instructor}
                </span>
                <span className="muted small">Volunteer instructor</span>
              </span>
            </div>
          </Card>

          <Card title="Reminders">
            <ul className="plain meta-list">
              <li>
                <Mail size={15} aria-hidden="true" /> Email two days before each session
              </li>
              <li>
                <Bell size={15} aria-hidden="true" /> Text message two hours before
              </li>
            </ul>
          </Card>
        </div>

        <aside className="stack">
          <form className="card card--shadow stack" style={{ '--stack': '14px' }} onSubmit={submit}>
            <p className="price">
              {c.price === 0 ? 'Free' : `$${c.price}`}
              <small>{c.priceNote}</small>
            </p>
            {full ? (
              <p className="small strong text-coral">Class full · {c.waitlist} on the waitlist</p>
            ) : (
              <p className="small strong">
                {c.seatsLeft} of {c.seats} seats left
              </p>
            )}
            <Field label="Participant name" value={member.name} autoComplete="name" />
            <Field label="Email" value={member.email} inputType="email" autoComplete="email" />
            <Field label="Phone for reminders" value={member.phone} inputType="tel" autoComplete="tel" />
            <div className="checks">
              <Checkbox label="Text me class reminders" defaultChecked />
              <Checkbox label="If the class fills, add me to the waitlist" defaultChecked />
            </div>
            <Button type="submit" block>
              {full ? 'Join the waitlist' : c.price === 0 ? 'Complete registration' : 'Continue to payment'}
            </Button>
          </form>
          <Note icon={ListOrdered} tone="neutral">
            Waitlist: when a seat opens, the next person is enrolled automatically and gets a text.
          </Note>
        </aside>
      </div>
    </div>
  );
}

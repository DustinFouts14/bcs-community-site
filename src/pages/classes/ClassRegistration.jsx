import { useNavigate, useParams } from 'react-router-dom';
import { Bell, CalendarDays, Image, ListOrdered, Mail, MapPin } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Avatar, BackLink, Card, Checkbox, Note, Photo } from '../../components/ui.jsx';
import { getClass, isFull, liveClass } from '../../data/classes.js';
import { useMember } from '../../data/account.js';
import { addBooking, classSignups } from '../../data/activity.js';
import { classBooking } from '../../data/orders.js';
import { useOverlay } from '../../lib/overlay.js';
import NotFound from '../NotFound.jsx';
import { useT } from '../../lib/i18n.js';

const TONES = { Spanish: 'teal', 'Arts and crafts': 'coral', Painting: 'gold' };

/* Figma: the nine "4.2 Class Registration: ..." frames. One template, data in data/classes.js.
 * Full class -> "Join the waitlist" opens the waitlist overlay.
 * Free class -> "Complete registration" goes to its success page.
 * Paid class -> "Continue to payment" goes to its checkout. */
export default function ClassRegistration() {
  const t = useT();
  const base = getClass(useParams().slug);
  const navigate = useNavigate();
  const { open } = useOverlay();
  const member = useMember();
  const [signups] = classSignups.use();
  if (!base) return <NotFound />;

  const c = liveClass(base, signups);
  const full = isFull(c) && !c.registered;

  const submit = (e) => {
    e.preventDefault();
    if (c.registered || c.waitlisted) {
      navigate('/my-bookings');
    } else if (full) {
      addBooking({
        key: `waitlist-${c.slug}`,
        kind: 'Class',
        icon: 'book',
        title: c.title,
        meta: `Waitlist place ${c.waitlist + 1} · ${c.when}`,
        status: ['On waitlist', 'gold'],
        actions: ['cancel'],
        slug: c.slug,
        waitlist: true,
        change: '/classes',
        details: `When a seat opens you’re enrolled automatically and get a text. ${c.price ? `The $${c.price} fee is charged only then.` : ''}`,
      });
      open('waitlist');
    } else if (c.price === 0) {
      addBooking(classBooking(c));
      navigate(`/success/class-${c.slug}`);
    } else navigate(`/checkout/class-${c.slug}`);
  };

  return (
    <div className="container page">
      <BackLink to="/classes">{t("Back to classes")}</BackLink>

      <div className="class-hero">
        <Photo icon={Image} tone={TONES[c.type]} label="" height={100} />
        <div>
          <div className="row" style={{ gap: 6 }}>
            <Badge tone="teal">{t(c.type)}</Badge>
            <Badge tone="teal">{t(c.level)}</Badge>
          </div>
          <h1 className="display class-hero__title">{t(c.title)}</h1>
          <div className="meta-inline">
            <span className="meta">
              <CalendarDays size={15} aria-hidden="true" /> {t(c.when)}
            </span>
            <span className="meta">
              <MapPin size={15} aria-hidden="true" /> {t(c.room)}
            </span>
          </div>
        </div>
      </div>

      <div className="layout-aside">
        <div className="stack">
          <Card title="About this class">
            <p className="muted">{t(c.about)}</p>
            <div className="row" style={{ marginTop: 16 }}>
              <Avatar initials={c.initials} />
              <span>
                <span className="strong" style={{ display: 'block' }}>
                  {t(c.instructor)}
                </span>
                <span className="muted small">{t("Volunteer instructor")}</span>
              </span>
            </div>
          </Card>

          <Card title="Reminders">
            <ul className="plain meta-list">
              <li>
                <Mail size={15} aria-hidden="true" /> {t("Email two days before each session")}
              </li>
              <li>
                <Bell size={15} aria-hidden="true" /> {t("Text message two hours before")}
              </li>
            </ul>
          </Card>
        </div>

        <aside className="stack">
          <form className="card card--shadow stack" style={{ '--stack': '14px' }} onSubmit={submit}>
            <p className="price">
              {t(c.price === 0 ? 'Free' : `$${c.price}`)}
              <small>{t(c.priceNote)}</small>
            </p>
            {t(c.registered ? (
              <p className="small strong text-success" role="status">
                {t("You’re registered ·")} {t(c.seatsLeft)} {t("of")} {t(c.seats)} {t("seats left")}
              </p>
            ) : c.waitlisted ? (
              <p className="small strong" role="status">
                {t("You’re on the waitlist ·")} {t(c.waitlist)} {t("waiting")}
              </p>
            ) : full ? (
              <p className="small strong text-coral">{t("Class full ·")} {t(c.waitlist)} {t("on the waitlist")}</p>
            ) : (
              <p className="small strong">
                {t(c.seatsLeft)} {t("of")} {t(c.seats)} {t("seats left")}
              </p>
            ))}
            <Field label="Participant name" value={member.name} autoComplete="name" required minLength={2} />
            <Field label="Email" value={member.email} inputType="email" autoComplete="email" required />
            <Field
              label="Phone for reminders"
              value={member.phone}
              inputType="tel"
              autoComplete="tel"
              pattern="[\d\s().+\-]{10,}"
              title="A 10 digit phone number, like (515) 555-0142"
            />
            <div className="checks">
              <Checkbox label="Text me class reminders" defaultChecked />
              <Checkbox label="If the class fills, add me to the waitlist" defaultChecked />
            </div>
            <Button type="submit" block variant={c.registered || c.waitlisted ? 'secondary' : 'primary'}>
              {t(c.registered || c.waitlisted
                ? 'View in My Bookings'
                : full
                  ? 'Join the waitlist'
                  : c.price === 0
                    ? 'Complete registration'
                    : 'Continue to payment')}
            </Button>
          </form>
          <Note icon={ListOrdered} tone="neutral">
            {t("Waitlist: when a seat opens, the next person is enrolled automatically and gets a text.")}
          </Note>
        </aside>
      </div>
    </div>
  );
}

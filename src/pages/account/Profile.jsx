import { useNavigate } from 'react-router-dom';
import { CreditCard, Plus, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Avatar, BackLink, Card, Checkbox, PageHead, SummaryLines } from '../../components/ui.jsx';
import { NOTIFICATION_TYPES, member, notificationPrefs } from '../../data/account.js';

/* Figma: 10.1.3 User Profile. The email, text and "Notify me about" choices are the same settings
 * as the notifications menu (data/account.js notificationPrefs). */
export default function Profile() {
  const navigate = useNavigate();
  const [prefs, setPrefs] = notificationPrefs.use();
  const save = (e) => {
    e?.preventDefault();
    navigate('/my-bookings');
  };

  return (
    <div className="container page">
      <BackLink to="/my-bookings">Back to My Bookings</BackLink>
      <PageHead title="My profile" lead="Update your details, reminders, payment methods and the people you help manage care for.">
        <Button type="submit" form="profile-form">
          Save changes
        </Button>
      </PageHead>

      <div className="layout-aside layout-aside--left">
        <aside className="card" style={{ textAlign: 'center' }}>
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
          <p className="muted small" style={{ marginTop: 8 }}>
            Member since Sep 2026
          </p>
          <hr className="divider" />
          <div style={{ textAlign: 'left' }}>
            <SummaryLines
              lines={[
                ['Bookings', '6 upcoming'],
                ['Monthly gift', '$60'],
                ['Language', member.language],
              ]}
            />
          </div>
          <Button variant="secondary" size="small" block style={{ marginTop: 16 }}>
            Change photo
          </Button>
        </aside>

        <form id="profile-form" className="stack" onSubmit={save}>
          <Card title="Personal info">
            <div className="form-grid">
              <Field label="Full name" value={member.name} autoComplete="name" />
              <Field label="Email" value={member.email} inputType="email" autoComplete="email" />
              <Field label="Mobile phone" value={member.phone} inputType="tel" autoComplete="tel" />
              <Field type="select" label="Preferred language" value={member.language} options={['English', 'Español']} />
              <Field className="span-all" label="Home address" value={member.address} autoComplete="street-address" />
            </div>
          </Card>

          <Card title="Reminders and notifications">
            <div className="checks">
              <Checkbox label="Email confirmations and receipts" checked={prefs.email} onChange={(e) => setPrefs({ email: e.target.checked })} />
              <Checkbox
                label="Text message reminders"
                hint="Sent the day before and on the day of each booking."
                checked={prefs.sms}
                onChange={(e) => setPrefs({ sms: e.target.checked })}
              />
              <Checkbox label="Monthly community newsletter" />
            </div>
            <fieldset className="checks" style={{ border: 0, padding: 0, margin: '18px 0 0' }}>
              <legend className="field__label" style={{ marginBottom: 10 }}>
                Notify me about
              </legend>
              {NOTIFICATION_TYPES.map((t) => (
                <Checkbox
                  key={t.id}
                  label={t.label}
                  hint={t.hint}
                  checked={!prefs.muted.includes(t.id)}
                  onChange={(e) =>
                    setPrefs((p) => ({ muted: e.target.checked ? p.muted.filter((m) => m !== t.id) : [...new Set([...p.muted, t.id])] }))
                  }
                />
              ))}
            </fieldset>
            <p className="muted small" style={{ marginTop: 12 }}>
              Changes apply right away, here, in the notifications menu and on My Bookings.
            </p>
            <div className="form-grid" style={{ marginTop: 16 }}>
              <Field type="select" label="Remind me" value="1 day before" options={['2 hours before', '1 day before', '2 days before']} />
              <Field type="select" label="Quiet hours" value="9:00 PM to 8:00 AM" options={['None', '9:00 PM to 8:00 AM', '10:00 PM to 7:00 AM']} />
            </div>
          </Card>

          <Card
            title="People I manage care for"
            action={
              <Button variant="ghost" size="small">
                <Plus size={16} aria-hidden="true" /> Add a person
              </Button>
            }
          >
            <div className="row card--sand" style={{ padding: 14, borderRadius: 12 }}>
              <Avatar initials="RL" />
              <span style={{ flex: 1 }}>
                <span className="strong" style={{ display: 'block' }}>
                  Rosa Lopez
                </span>
                <span className="muted small">Mother · home care visits and rides · 412 Oak St</span>
              </span>
              <Button variant="ghost" size="small" aria-label="Edit Rosa Lopez">
                Edit
              </Button>
            </div>
          </Card>

          <Card
            title="Payment methods"
            action={
              <Button variant="ghost" size="small">
                <Plus size={16} aria-hidden="true" /> Add payment method
              </Button>
            }
          >
            <div className="row card--sand" style={{ padding: 14, borderRadius: 12 }}>
              <span className="icon-circle icon-circle--white" aria-hidden="true">
                <CreditCard size={20} />
              </span>
              <span style={{ flex: 1 }}>
                <span className="strong" style={{ display: 'block' }}>
                  Visa ending 4242
                </span>
                <span className="muted small">Expires 08/28 · Default for bookings and monthly gift</span>
              </span>
              <Badge tone="green">Default</Badge>
              <Button variant="ghost" size="small" aria-label="Edit Visa ending 4242">
                Edit
              </Button>
            </div>
          </Card>

          <Card title="Privacy and security">
            <p className="row muted" style={{ alignItems: 'flex-start', gap: 10 }}>
              <ShieldCheck size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              Your care and payment details are encrypted and only shared with staff who need them.
            </p>
            <div className="row row--wrap" style={{ marginTop: 16 }}>
              <Button variant="secondary" size="small">
                Download my data
              </Button>
              <Button variant="ghost" size="small" style={{ color: 'var(--color-coral)' }}>
                Delete account
              </Button>
            </div>
          </Card>

          <div className="row row--end">
            <Button variant="secondary" to="/my-bookings">
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Plus, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import Field from '../../components/Field.jsx';
import { Avatar, BackLink, Card, Checkbox, Modal, PageHead, SummaryLines } from '../../components/ui.jsx';
import { NOTIFICATION_TYPES, notificationPrefs, session, signOut, useMember } from '../../data/account.js';
import { SAVED_KEYS, activity, giving, profileExtras } from '../../data/activity.js';
import { formValues, money } from '../../lib/format.js';
import SignedOut from './SignedOut.jsx';
import { useT } from '../../lib/i18n.js';

const MAX_PHOTO = 500 * 1024;

/* Figma: 10.1.3 User Profile. Saving updates the details used across the site (checkout, receipts,
 * confirmations). The email, text and "Notify me about" choices are the same settings as the
 * notifications menu (data/account.js notificationPrefs). Everything is kept in this browser. */
export default function Profile() {
  const t = useT();
  const navigate = useNavigate();
  const member = useMember();
  const [prefs, setPrefs] = notificationPrefs.use();
  const [extras, setExtras] = profileExtras.use();
  const [{ upcoming }] = activity.use();
  const [g] = giving.use();
  const [editing, setEditing] = useState(null); // 'person:<id>' | 'person:new' | 'card:new'
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState('');
  const photoInput = useRef(null);
  if (!member.signedIn) return <SignedOut what="your profile" />;

  const save = (e) => {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    session.set({
      name: v['Full name'].trim(),
      email: v.Email.trim(),
      phone: v['Mobile phone'].trim(),
      language: v['Preferred language'],
      address: v['Home address'].trim(),
    });
    navigate('/my-bookings', { state: { added: 'Your profile is saved.' } });
  };

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setMessage('Choose an image file (JPG, PNG or GIF).');
    if (file.size > MAX_PHOTO) return setMessage('Choose a photo under 500 KB.');
    const reader = new FileReader();
    reader.onload = () => {
      setExtras({ photo: reader.result });
      setMessage('Photo updated.');
    };
    reader.readAsDataURL(file);
  };

  const downloadData = () => {
    const data = Object.fromEntries(
      SAVED_KEYS.map((k) => {
        try {
          return [k.replace('bcs.', ''), JSON.parse(localStorage.getItem(k) ?? 'null')];
        } catch {
          return [k, null];
        }
      }),
    );
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'best-community-service-my-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    setMessage('Your data was downloaded as a JSON file.');
  };

  const deleteAccount = () => {
    SAVED_KEYS.forEach((k) => localStorage.removeItem(k));
    signOut();
    window.location.assign('/');
  };

  const savePerson = (e, id) => {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const person = { id: id ?? `p${Date.now()}`, name: v.Name.trim(), relation: v.Relationship.trim(), services: v['Services they use'], address: v.Address.trim() };
    setExtras((x) => ({ people: id ? x.people.map((p) => (p.id === id ? person : p)) : [...x.people, person] }));
    setEditing(null);
    setMessage(`${person.name} saved.`);
  };

  const saveCard = (e) => {
    e.preventDefault();
    const v = formValues(e.currentTarget);
    const digits = v['Card number'].replace(/\D/g, '');
    // Only the brand and last 4 digits are kept, like a real saved card.
    const brand = /^4/.test(digits) ? 'Visa' : /^5/.test(digits) ? 'Mastercard' : /^3/.test(digits) ? 'Amex' : 'Card';
    const card = { id: `c${Date.now()}`, brand, last4: digits.slice(-4), exp: v.Expiration, default: false };
    setExtras((x) => ({ cards: [...x.cards, card] }));
    setEditing(null);
    setMessage(`${brand} ending ${card.last4} added.`);
  };

  const setDefaultCard = (id) => setExtras((x) => ({ cards: x.cards.map((c) => ({ ...c, default: c.id === id })) }));
  const removeCard = (id) => setExtras((x) => ({ cards: x.cards.filter((c) => c.id !== id) }));

  return (
    <div className="container page">
      <BackLink to="/my-bookings">{t("Back to My Bookings")}</BackLink>
      <PageHead title="My profile" lead="Update your details, reminders, payment methods and the people you help manage care for.">
        <Button type="submit" form="profile-form">
          {t("Save changes")}
        </Button>
      </PageHead>
      <p className="sr-only" role="status" aria-live="polite">
        {t(message)}
      </p>

      <div className="layout-aside layout-aside--left">
        <aside className="card" style={{ textAlign: 'center' }}>
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <Avatar initials={member.initials} size="lg" photo={extras.photo} />
          </div>
          <h2 className="card-title" style={{ marginTop: 12 }}>
            {t(member.name)}
          </h2>
          <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: 6 }}>
            <Badge tone="teal">{t("Client")}</Badge>
            {t(g.monthly && <Badge tone="gold">{t("Donor")}</Badge>)}
          </div>
          <p className="muted small" style={{ marginTop: 8 }}>
            {t("Member since Sep 2026")}
          </p>
          <hr className="divider" />
          <div style={{ textAlign: 'left' }}>
            <SummaryLines
              lines={[
                ['Bookings', `${upcoming.length} upcoming`],
                ['Monthly gift', g.monthly ? money(g.monthly.amount).replace('.00', '') : 'None'],
                ['Language', member.language],
              ]}
            />
          </div>
          <input ref={photoInput} type="file" accept="image/*" hidden onChange={pickPhoto} />
          <Button variant="secondary" size="small" block style={{ marginTop: 16 }} onClick={() => photoInput.current?.click()}>
            {t("Change photo")}
          </Button>
          {t(extras.photo && (
            <button type="button" className="text-link small" style={{ marginTop: 8 }} onClick={() => setExtras({ photo: null })}>
              {t("Remove photo")}
            </button>
          ))}
          {t(message && (
            <p className="small text-success strong" style={{ marginTop: 10 }}>
              {t(message)}
            </p>
          ))}
        </aside>

        <div className="stack">
          <form id="profile-form" className="stack" onSubmit={save}>
            <Card title="Personal info">
              <div className="form-grid">
                <Field label="Full name" value={member.name} autoComplete="name" required minLength={2} />
                <Field label="Email" value={member.email} inputType="email" autoComplete="email" required />
                <Field
                  label="Mobile phone"
                  value={member.phone}
                  inputType="tel"
                  autoComplete="tel"
                  required
                  pattern="[\d\s().+\-]{10,}"
                  title="A 10 digit phone number, like (515) 555-0142"
                />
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
                <Checkbox
                  label="Monthly community newsletter"
                  checked={Boolean(prefs.newsletter)}
                  onChange={(e) => setPrefs({ newsletter: e.target.checked })}
                />
              </div>
              <fieldset className="checks" style={{ border: 0, padding: 0, margin: '18px 0 0' }}>
                <legend className="field__label" style={{ marginBottom: 10 }}>
                  {t("Notify me about")}
                </legend>
                {NOTIFICATION_TYPES.map((type) => (
                  <Checkbox
                    key={type.id}
                    label={type.label}
                    hint={type.hint}
                    checked={!prefs.muted.includes(type.id)}
                    onChange={(e) =>
                      setPrefs((p) => ({ muted: e.target.checked ? p.muted.filter((m) => m !== type.id) : [...new Set([...p.muted, type.id])] }))
                    }
                  />
                ))}
              </fieldset>
              <p className="muted small" style={{ marginTop: 12 }}>
                {t("Changes apply right away, here, in the notifications menu and on My Bookings.")}
              </p>
              <div className="form-grid" style={{ marginTop: 16 }}>
                <Field
                  type="select"
                  label="Remind me"
                  value={prefs.remindMe ?? '1 day before'}
                  onChange={(e) => setPrefs({ remindMe: e.target.value })}
                  options={['2 hours before', '1 day before', '2 days before']}
                />
                <Field
                  type="select"
                  label="Quiet hours"
                  value={prefs.quietHours ?? '9:00 PM to 8:00 AM'}
                  onChange={(e) => setPrefs({ quietHours: e.target.value })}
                  options={['None', '9:00 PM to 8:00 AM', '10:00 PM to 7:00 AM']}
                />
              </div>
            </Card>
          </form>

          <Card
            title="People I manage care for"
            action={
              <Button variant="ghost" size="small" onClick={() => setEditing('person:new')}>
                <Plus size={16} aria-hidden="true" /> {t("Add a person")}
              </Button>
            }
          >
            <div className="stack" style={{ '--stack': '10px' }}>
              {t(extras.people.length === 0 && <p className="muted small">{t("No one added yet.")}</p>)}
              {extras.people.map((p) =>
                editing === `person:${p.id}` ? (
                  <PersonForm key={p.id} person={p} onSave={(e) => savePerson(e, p.id)} onCancel={() => setEditing(null)} />
                ) : (
                  <div key={p.id} className="row card--sand" style={{ padding: 14, borderRadius: 12 }}>
                    <Avatar initials={p.name.split(' ').map((w) => w[0]).join('').slice(0, 2)} />
                    <span style={{ flex: 1 }}>
                      <span className="strong" style={{ display: 'block' }}>
                        {t(p.name)}
                      </span>
                      <span className="muted small">
                        {[p.relation, p.services, p.address].filter(Boolean).map((x) => t(x)).join(' · ')}
                      </span>
                    </span>
                    <Button variant="ghost" size="small" aria-label={`Edit ${p.name}`} onClick={() => setEditing(`person:${p.id}`)}>
                      {t("Edit")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => setExtras((x) => ({ people: x.people.filter((q) => q.id !== p.id) }))}
                    >
                      {t("Remove")}
                    </Button>
                  </div>
                ),
              )}
              {t(editing === 'person:new' && <PersonForm onSave={(e) => savePerson(e)} onCancel={() => setEditing(null)} />)}
            </div>
          </Card>

          <Card
            title="Payment methods"
            action={
              <Button variant="ghost" size="small" onClick={() => setEditing('card:new')}>
                <Plus size={16} aria-hidden="true" /> {t("Add payment method")}
              </Button>
            }
          >
            <div className="stack" style={{ '--stack': '10px' }}>
              {extras.cards.map((c) => (
                <div key={c.id} className="row row--wrap card--sand" style={{ padding: 14, borderRadius: 12 }}>
                  <span className="icon-circle icon-circle--white" aria-hidden="true">
                    <CreditCard size={20} />
                  </span>
                  <span style={{ flex: 1 }}>
                    <span className="strong" style={{ display: 'block' }}>
                      {t(c.brand)} {t("ending")} {t(c.last4)}
                    </span>
                    <span className="muted small">
                      {t("Expires")} {t(c.exp)}
                      {t(c.default ? ' · Default for bookings and monthly gift' : '')}
                    </span>
                  </span>
                  {t(c.default ? (
                    <Badge tone="green">{t("Default")}</Badge>
                  ) : (
                    <>
                      <Button variant="ghost" size="small" onClick={() => setDefaultCard(c.id)}>
                        {t("Make default")}
                      </Button>
                      <Button variant="ghost" size="small" aria-label={`Remove ${c.brand} ending ${c.last4}`} onClick={() => removeCard(c.id)}>
                        {t("Remove")}
                      </Button>
                    </>
                  ))}
                </div>
              ))}
              {t(editing === 'card:new' && (
                <form className="card stack" style={{ '--stack': '12px' }} onSubmit={saveCard} aria-label={t("Add a card")}>
                  <div className="form-grid form-grid--3">
                    <Field className="span-all" label="Card number" placeholder="1234 5678 9012 3456" inputMode="numeric" autoComplete="cc-number" required pattern="[\d ]{13,23}" title="13 to 19 digits" />
                    <Field label="Expiration" placeholder="MM / YY" autoComplete="cc-exp" required pattern="(0[1-9]|1[0-2]) ?/ ?\d{2}" title="Month and year, like 08 / 28" />
                    <Field label="Security code" placeholder="CVC" inputMode="numeric" autoComplete="cc-csc" required pattern="\d{3,4}" title="3 or 4 digits" />
                  </div>
                  <p className="muted small">{t("Only the last 4 digits are saved. Card numbers never touch our servers.")}</p>
                  <div className="row row--end">
                    <Button variant="secondary" size="small" onClick={() => setEditing(null)}>
                      {t("Cancel")}
                    </Button>
                    <Button type="submit" size="small">
                      {t("Add card")}
                    </Button>
                  </div>
                </form>
              ))}
            </div>
          </Card>

          <Card title="Privacy and security">
            <p className="row muted" style={{ alignItems: 'flex-start', gap: 10 }}>
              <ShieldCheck size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              {t("Your care and payment details are encrypted and only shared with staff who need them.")}
            </p>
            <div className="row row--wrap" style={{ marginTop: 16 }}>
              <Button variant="secondary" size="small" onClick={downloadData}>
                {t("Download my data")}
              </Button>
              <Button variant="ghost" size="small" style={{ color: 'var(--color-coral)' }} onClick={() => setConfirmDelete(true)}>
                {t("Delete account")}
              </Button>
            </div>
          </Card>

          <div className="row row--end">
            <Button variant="secondary" to="/my-bookings">
              {t("Cancel")}
            </Button>
            <Button type="submit" form="profile-form">
              {t("Save changes")}
            </Button>
          </div>
        </div>
      </div>

      {t(confirmDelete && (
        <Modal label="Delete your account?" onClose={() => setConfirmDelete(false)}>
          <h2 className="display" style={{ fontSize: 26, paddingRight: 40 }}>
            {t("Delete your account?")}
          </h2>
          <p className="muted" style={{ marginTop: 12 }}>
            {t("This removes your profile, bookings, requests, gifts and settings from this browser and signs you out. It can’t be undone.")}
          </p>
          <div className="row row--end" style={{ marginTop: 20 }}>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              {t("Keep my account")}
            </Button>
            <Button onClick={deleteAccount} style={{ background: 'var(--color-coral)', borderColor: 'var(--color-coral)' }}>
              {t("Delete account")}
            </Button>
          </div>
        </Modal>
      ))}
    </div>
  );
}

function PersonForm({ person, onSave, onCancel }) {
  const t = useT();
  return (
    <form className="card stack" style={{ '--stack': '12px' }} onSubmit={onSave} aria-label={t(person ? `Edit ${person.name}` : 'Add a person')}>
      <div className="form-grid">
        <Field label="Name" value={person?.name ?? ''} required minLength={2} />
        <Field label="Relationship" value={person?.relation ?? ''} placeholder="Mother, neighbor, client..." />
        <Field
          type="select"
          label="Services they use"
          value={person?.services ?? 'home care visits and rides'}
          options={['home care visits and rides', 'home care visits', 'rides']}
        />
        <Field label="Address" value={person?.address ?? ''} autoComplete="street-address" />
      </div>
      <div className="row row--end">
        <Button variant="secondary" size="small" onClick={onCancel}>
          {t("Cancel")}
        </Button>
        <Button type="submit" size="small">
          {t("Save person")}
        </Button>
      </div>
    </form>
  );
}

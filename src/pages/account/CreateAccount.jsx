import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { MultiChipGroup } from '../../components/Chip.jsx';
import { Checkbox } from '../../components/ui.jsx';
import { member, signIn } from '../../data/account.js';
import { startFresh } from '../../data/activity.js';
import { formValues } from '../../lib/format.js';
import AuthShell from './AuthShell.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 10.1.1 Create Account */
export default function CreateAccount() {
  const t = useT();
  const navigate = useNavigate();
  return (
    <AuthShell
      tab="create"
      aside={
        <>
          <h1 className="auth__title">{t("Join your neighbors.")}</h1>
          <p>
            {t("A free account lets you book services, sign up for classes, request rides and care, and keep track of it all in one place.")}
          </p>
          <ul className="plain stack" style={{ '--stack': '10px' }}>
            {['Book and pay in a few steps', 'Get reminders by text or email', 'Use the site in English or Spanish'].map((point) => (
              <li key={point} className="row">
                <Check size={18} aria-hidden="true" /> {t(point)}
              </li>
            ))}
          </ul>
        </>
      }
    >
      <h2 className="display" style={{ fontSize: 30 }}>
        {t("Create your account")}
      </h2>
      <p className="muted" style={{ margin: '12px 0 20px' }}>
        {t("It takes about a minute. We’ll text you a code to confirm your phone.")}
      </p>
      <form
        className="stack"
        style={{ '--stack': '16px' }}
        onSubmit={(e) => {
          e.preventDefault();
          const v = formValues(e.currentTarget);
          startFresh();
          signIn({
            name: v['Full name'].trim(),
            email: v.Email.trim(),
            phone: v['Mobile phone'].trim(),
            language: v['Preferred language'],
            address: '',
          });
          navigate('/my-bookings/profile');
        }}
      >
        <Field label="Full name" value={member.name} autoComplete="name" required minLength={2} />
        <div className="form-grid">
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
        </div>
        <Field type="select" label="Preferred language" value="Español" options={['English', 'Español']} />
        <div>
          <p className="field__label" style={{ marginBottom: 8 }}>
            {t("What brings you here?")}
          </p>
          <MultiChipGroup
            label="What brings you here?"
            options={['Book services', 'Take classes', 'Get rides or care', 'Volunteer', 'Donate']}
            defaultSelected={['Book services', 'Get rides or care']}
          />
        </div>
        <div className="checks">
          <Checkbox
            label={
              <>
                {t("I agree to the")} <Link className="text-primary" to="/support#privacy">{t("terms of use and privacy notice")}</Link>
              </>
            }
            defaultChecked
            required
          />
          <Checkbox label="Text me booking reminders" defaultChecked />
        </div>
        <Button type="submit" block>
          {t("Create account")}
        </Button>
        <p className="muted small" style={{ textAlign: 'center' }}>
          {t("Already have an account?")}{' '}
          <Link to="/sign-in" className="text-link">
            {t("Sign in")}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

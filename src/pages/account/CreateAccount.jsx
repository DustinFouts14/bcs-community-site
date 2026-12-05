import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { MultiChipGroup } from '../../components/Chip.jsx';
import { Checkbox } from '../../components/ui.jsx';
import { member } from '../../data/account.js';
import AuthShell from './AuthShell.jsx';

/* Figma: 10.1.1 Create Account */
export default function CreateAccount() {
  const navigate = useNavigate();
  return (
    <AuthShell
      tab="create"
      aside={
        <>
          <h1 className="auth__title">Join your neighbors.</h1>
          <p>
            A free account lets you book services, sign up for classes, request rides and care, and keep track of it all
            in one place.
          </p>
          <ul className="plain stack" style={{ '--stack': '10px' }}>
            {['Book and pay in a few steps', 'Get reminders by text or email', 'Use the site in English or Spanish'].map((t) => (
              <li key={t} className="row">
                <Check size={18} aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </>
      }
    >
      <h2 className="display" style={{ fontSize: 30 }}>
        Create your account
      </h2>
      <p className="muted" style={{ margin: '12px 0 20px' }}>
        It takes about a minute. We’ll text you a code to confirm your phone.
      </p>
      <form
        className="stack"
        style={{ '--stack': '16px' }}
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/my-bookings/profile');
        }}
      >
        <Field label="Full name" value={member.name} autoComplete="name" />
        <div className="form-grid">
          <Field label="Email" value={member.email} inputType="email" autoComplete="email" />
          <Field label="Mobile phone" value={member.phone} inputType="tel" autoComplete="tel" />
        </div>
        <Field type="select" label="Preferred language" value="Español" options={['English', 'Español']} />
        <div>
          <p className="field__label" style={{ marginBottom: 8 }}>
            What brings you here?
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
                I agree to the <Link className="text-primary" to="/support#privacy">terms of use and privacy notice</Link>
              </>
            }
            defaultChecked
            required
          />
          <Checkbox label="Text me booking reminders" defaultChecked />
        </div>
        <Button type="submit" block>
          Create account
        </Button>
        <p className="muted small" style={{ textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/sign-in" className="text-link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

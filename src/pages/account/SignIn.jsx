import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { Note } from '../../components/ui.jsx';
import { session, signIn } from '../../data/account.js';
import { formValues } from '../../lib/format.js';
import AuthShell from './AuthShell.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 10.1 Sign In. Passwordless sample flow: no code is really sent or checked. */
export default function SignIn() {
  const t = useT();
  const navigate = useNavigate();
  const [sent, setSent] = useState(true);
  const [code, setCode] = useState(['4', '8', '1', '2', '', '']);
  const [who, setWho] = useState(session.get().phone);
  const [error, setError] = useState('');
  const inputs = useRef([]);
  const isEmail = who.includes('@');
  const validWho = isEmail ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(who.trim()) : who.replace(/\D/g, '').length >= 10;

  const setDigit = (i, v) => {
    const digit = v.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  };

  return (
    <AuthShell
      tab="sign-in"
      aside={
        <>
          <h1 className="auth__title">{t("One account for every service.")}</h1>
          <p>{t("Book rooms, register for classes, request rides and care, give, and volunteer, all from one place.")}</p>
          <figure className="auth__quote" style={{ margin: 'auto 0 0' }}>
            <blockquote className="display" style={{ margin: 0, fontSize: 18, lineHeight: 1.35 }}>
              {t("“I booked my mom’s rides and her care visits in five minutes, in Spanish.”")}
            </blockquote>
            <figcaption className="small" style={{ marginTop: 8 }}>
              {t("Maria L., Ames")}
            </figcaption>
          </figure>
        </>
      }
    >
      <h2 className="display" style={{ fontSize: 30 }}>
        {t("Welcome back")}
      </h2>
      <p className="muted" style={{ margin: '12px 0 20px' }}>
        {t("Sign in with your phone number or email. We’ll send you a one time code. No password needed.")}
      </p>
      <form
        className="stack"
        style={{ '--stack': '16px' }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!validWho) return setError('Enter a 10 digit phone number or an email address.');
          if (code.join('').length < 6) {
            setError('Enter all 6 digits of the code.');
            inputs.current[code.findIndex((d) => !d)]?.focus();
            return;
          }
          const v = formValues(e.currentTarget);
          signIn(isEmail ? { email: v['Phone or email'].trim() } : { phone: v['Phone or email'].trim() });
          navigate('/my-bookings');
        }}
      >
        <Field
          label="Phone or email"
          value={who}
          onChange={(e) => {
            setWho(e.target.value);
            setError('');
          }}
          autoComplete="username"
          aria-invalid={Boolean(error) && !validWho}
          required
        />
        <Button
          variant="secondary"
          block
          onClick={() => {
            if (!validWho) return setError('Enter a 10 digit phone number or an email address.');
            setError('');
            setSent(true);
            setCode(['', '', '', '', '', '']);
            setTimeout(() => inputs.current[0]?.focus(), 0);
          }}
        >
          {t("Send my code")}
        </Button>
        {t(sent && (
          <fieldset style={{ border: 0, padding: 0, margin: '16px 0 0' }}>
            <legend className="field__label" style={{ marginBottom: 8 }}>
              {t("Enter the 6 digit code")}
            </legend>
            <div className="otp">
              {code.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (inputs.current[i] = el)}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => e.key === 'Backspace' && !d && i > 0 && inputs.current[i - 1]?.focus()}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  aria-label={t(`Digit ${i + 1}`)}
                  className={d ? 'filled' : ''}
                />
              ))}
            </div>
            <p className="muted small" style={{ marginTop: 10 }}>
              {t("Code sent to")} {t(who)} {t("· Resend in 0:42")}
            </p>
          </fieldset>
        ))}
        {t(error && (
          <p className="small strong text-coral" role="alert">
            {t(error)}
          </p>
        ))}
        <Button type="submit" block>
          {t("Verify and continue")}
        </Button>
      </form>
      <div style={{ marginTop: 20 }}>
        <Note icon={ShieldCheck} tone="neutral">
          {t("Each account has a role (client, donor, volunteer, employee or admin) and only sees what that role allows.")}
        </Note>
      </div>
    </AuthShell>
  );
}

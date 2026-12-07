import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Car, House, Lock, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { Checkbox, IconCircle, Note, PageHead, Segmented } from '../../components/ui.jsx';
import { useMember } from '../../data/account.js';
import { recordGift } from '../../data/activity.js';
import { RULES, formValues } from '../../lib/format.js';
import { DESIGNATIONS } from '../../data/services.js';
import { useT } from '../../lib/i18n.js';

const IMPACT = [
  [Car, '$25', 'covers a round trip ride to a medical appointment'],
  [House, '$60', 'funds a week of companion visits for an older neighbor'],
  [BookOpen, '$150', 'sponsors a free Spanish class for 10 students'],
];

/* Figma: 7.1 Donate */
export default function Donate() {
  const t = useT();
  const navigate = useNavigate();
  const member = useMember();
  const [frequency, setFrequency] = useState('Monthly');
  const [amount, setAmount] = useState('$60');
  const [other, setOther] = useState('75');
  const [dedicate, setDedicate] = useState(false);

  const value = amount === 'Other' ? `$${other || 0}` : amount;
  const dollars = Number(value.replace(/[^\d]/g, ''));
  const cta = frequency === 'Monthly' ? `Give ${value} monthly` : `Give ${value}`;

  return (
    <div className="container page">
      <div className="layout-aside layout-aside--wide" style={{ gridTemplateColumns: 'minmax(0, 1fr) 400px', gap: 28 }}>
        <div>
          <PageHead
            crumbs={[['Home', '/'], ['Donate']]}
            title="Give to your neighbors"
            lead="Your gift funds rides, home care visits, free classes and the space our community gathers in."
          />
          <ul className="plain stack" style={{ '--stack': '16px' }}>
            {IMPACT.map(([Icon, amt, text]) => (
              <li key={amt} className="card row" style={{ gap: 18 }}>
                <IconCircle icon={Icon} tone="gold" />
                <span>
                  <span className="price" style={{ fontSize: 24, display: 'block' }}>
                    {t(amt)}
                  </span>
                  <span className="muted">{t(text)}</span>
                </span>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 16 }}>
            <Note icon={ShieldCheck}>
              {t("Best Community Service is a 501(c)(3) nonprofit. Gifts are tax deductible as allowed by law.")}
            </Note>
          </div>
        </div>

        <form
          className="card card--lg card--shadow stack"
          style={{ '--stack': '16px', marginTop: 24 }}
          aria-label={t("Donation")}
          onSubmit={(e) => {
            e.preventDefault();
            if (!dollars) return;
            const v = formValues(e.currentTarget);
            recordGift({
              amount: dollars,
              frequency,
              designation: v['Designate my gift'],
              anonymous: Boolean(v['Give anonymously']),
              honoree: v['In honor or memory of'] || null,
            });
            navigate('/donate/receipt');
          }}
        >
          <p className="eyebrow">{t("One time and recurring giving")}</p>
          <Segmented label="How often" options={['One time', 'Monthly']} value={frequency} onChange={setFrequency} />
          <div>
            <p className="field__label" style={{ marginBottom: 8 }}>
              {t("Amount")}
            </p>
            <ChipGroup label="Amount" options={['$25', '$60', '$150', '$500', 'Other']} value={amount} onChange={setAmount} />
          </div>
          {t(amount === 'Other' && (
            <Field
              label="Other amount (USD)"
              value={other}
              onChange={(e) => setOther(e.target.value.replace(/[^\d]/g, ''))}
              inputMode="numeric"
              required
              aria-invalid={!dollars}
              hint={!dollars ? 'Enter an amount of at least $1.' : undefined}
            />
          ))}
          <Field type="select" label="Designate my gift" value={DESIGNATIONS[0]} options={DESIGNATIONS} />
          <div className="form-grid">
            <Field label="Full name" value={member.name} autoComplete="name" required />
            <Field label="Email" value={member.email} inputType="email" autoComplete="email" required />
          </div>
          <div className="checks">
            <Checkbox label="Give anonymously" hint="Your name is never shown in public lists or reports." />
            <Checkbox label="Dedicate this gift in honor or memory of someone" onChange={(e) => setDedicate(e.target.checked)} />
          </div>
          {t(dedicate && <Field label="In honor or memory of" placeholder="Name" required />)}
          <hr className="divider" style={{ margin: 0 }} />
          <p className="row small text-success strong" style={{ gap: 6 }}>
            <Lock size={14} aria-hidden="true" /> {t("Secure payment")}
          </p>
          <div className="form-grid form-grid--3">
            <Field className="span-all" label="Card number" placeholder="1234 5678 9012 3456" autoComplete="cc-number" {...RULES.cardNumber} />
            <Field label="Expiration" placeholder="MM / YY" autoComplete="cc-exp" {...RULES.cardExp} />
            <Field label="Security code" placeholder="CVC" autoComplete="cc-csc" {...RULES.cvc} />
            <Field label="ZIP" placeholder="50010" autoComplete="postal-code" {...RULES.zip} />
          </div>
          <Button type="submit" variant="accent" block disabled={!dollars}>
            {t(cta)}
          </Button>
          <p className="muted small">
            {t(frequency === 'Monthly' ? 'Cancel or change your monthly gift any time.' : 'A receipt is emailed right away.')}
          </p>
        </form>
      </div>
    </div>
  );
}

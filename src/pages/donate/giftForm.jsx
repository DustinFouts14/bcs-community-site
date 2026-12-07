import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup } from '../../components/Chip.jsx';
import { BackLink, PageHead } from '../../components/ui.jsx';
import { DESIGNATIONS } from '../../data/services.js';
import { giving, updateMonthlyGift } from '../../data/activity.js';
import { formValues } from '../../lib/format.js';
import { useT } from '../../lib/i18n.js';

/* Shared by the two "Manage Monthly Gift" frames (7.1.1 and 7.3): the amount chips, charge date,
 * designation and card, starting from the saved monthly gift and saved back to it. */

const DAYS = ['1st of each month', '15th of each month', '28th of each month'];

export function useGiftForm(options) {
  const [g] = giving.use();
  const m = g.monthly ?? { amount: 60, day: 28, designation: DESIGNATIONS[0] };
  const preset = `$${m.amount}`;
  const [amount, setAmount] = useState(options.includes(preset) ? preset : 'Other');
  const [other, setOther] = useState(options.includes(preset) ? '75' : String(m.amount));
  const dollars = Number((amount === 'Other' ? other : amount).replace(/[^\d]/g, ''));

  /** Saves the form's choices; returns false when the amount is missing. */
  const save = (formEl) => {
    if (!dollars) return false;
    const v = formValues(formEl);
    updateMonthlyGift({
      amount: dollars,
      day: parseInt(v['Charge date'], 10),
      designation: v['Designate my gift'],
      anonymous: Boolean(v['Give anonymously']),
    });
    return true;
  };

  return { options, monthly: m, amount, setAmount, other, setOther, dollars, save };
}

export function GiftChanges({ form }) {
  const t = useT();
  const { monthly: m } = form;
  const day = DAYS.find((d) => parseInt(d, 10) === m.day) ?? DAYS[2];
  return (
    <>
      <div>
        <p className="field__label" style={{ marginBottom: 8 }}>
          {t("Monthly amount")}
        </p>
        <ChipGroup label="Monthly amount" options={form.options} value={form.amount} onChange={form.setAmount} />
      </div>
      {form.amount === 'Other' && (
        <Field
          label="Other amount (USD)"
          value={form.other}
          onChange={(e) => form.setOther(e.target.value.replace(/[^\d]/g, ''))}
          inputMode="numeric"
          aria-invalid={!form.dollars}
          hint={!form.dollars ? 'Enter an amount of at least $1.' : undefined}
        />
      )}
      <div className="form-grid">
        <Field type="select" label="Charge date" value={day} options={DAYS} />
        <Field type="select" label="Designate my gift" value={m.designation} options={DESIGNATIONS} />
        <Field type="select" label="Payment method" value="Visa ending 4242" options={['Visa ending 4242', 'Add a new card']} />
      </div>
    </>
  );
}

/** Shown on the manage pages once the monthly gift is cancelled. */
export function NoMonthlyGift() {
  const t = useT();
  return (
    <div className="container page">
      <BackLink to="/my-bookings">{t("Back to My Bookings")}</BackLink>
      <PageHead title="Manage your monthly gift" lead="You don’t have a monthly gift right now." />
      <div className="card row row--between row--wrap" style={{ gap: 16 }}>
        <p className="row" style={{ gap: 12 }}>
          <HeartHandshake size={22} aria-hidden="true" className="text-primary" />
          {t("Restart a monthly gift any time. Past receipts stay in My Bookings.")}
        </p>
        <Button to="/donate">{t("Start a monthly gift")}</Button>
      </div>
    </div>
  );
}

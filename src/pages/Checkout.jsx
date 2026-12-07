import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import Button from '../components/Button.jsx';
import Chip from '../components/Chip.jsx';
import Field from '../components/Field.jsx';
import { BackLink, Checkbox, Note, Stepper, SummaryLines } from '../components/ui.jsx';
import { getCheckout, resolveEntry, useOrderContext } from '../data/orders.js';
import { FEE_SCHEDULE } from '../data/services.js';
import { addBooking } from '../data/activity.js';
import { RULES, money } from '../lib/format.js';
import NotFound from './NotFound.jsx';
import { useT } from '../lib/i18n.js';

/* Figma: 10.2 Checkout and Payment, and every "10.2 Checkout: ..." frame. One template, data in data/orders.js.
 * Sample only: nothing is charged and no card data leaves the page. */
export default function Checkout() {
  const t = useT();
  const base = getCheckout(useParams().orderId);
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const ctx = useOrderContext();
  const member = ctx.member;
  if (!base) return <NotFound />;
  const order = resolveEntry(base, ctx);

  return (
    <div className="container page">
      <BackLink>{t("Back to details")}</BackLink>
      <div className="page-head">
        <h1 className="page-title">{t("Payment")}</h1>
        <Stepper steps={['Details', 'Payment', 'Confirmation']} current={1} />
      </div>

      <div className="layout-aside">
        <form
          className="card card--lg"
          aria-label={t("Payment")}
          onSubmit={(e) => {
            e.preventDefault();
            if (order.booking) addBooking(order.booking(ctx));
            navigate(`/success/${order.success}`);
          }}
        >
          <div className="row row--between" style={{ marginBottom: 16 }}>
            <h2 className="card-title">{t("How would you like to pay?")}</h2>
            <span className="row small text-success strong" style={{ gap: 6 }}>
              <Lock size={14} aria-hidden="true" /> {t("Secure checkout")}
            </span>
          </div>
          <div className="row" style={{ gap: 8, marginBottom: 20 }} role="group" aria-label={t("Payment method")}>
            <Chip selected={method === 'card'} onClick={() => setMethod('card')}>
              {t("Credit or debit card")}
            </Chip>
            <Chip selected={method === 'bank'} onClick={() => setMethod('bank')}>
              {t("Bank account")}
            </Chip>
          </div>

          {t(method === 'card' ? (
            <div className="form-grid form-grid--3">
              <Field className="span-all" label="Card number" placeholder="1234 5678 9012 3456" autoComplete="cc-number" {...RULES.cardNumber} />
              <Field label="Expiration" placeholder="MM / YY" autoComplete="cc-exp" {...RULES.cardExp} />
              <Field label="Security code" placeholder="CVC" autoComplete="cc-csc" {...RULES.cvc} />
              <Field label="Billing ZIP" placeholder="50010" autoComplete="postal-code" {...RULES.zip} />
              <Field className="span-all" label="Name on card" value={member.name} autoComplete="cc-name" required />
            </div>
          ) : (
            <div className="form-grid">
              <Field className="span-all" label="Account holder" value={member.name} required />
              <Field label="Routing number" placeholder="9 digits" {...RULES.routing} />
              <Field label="Account number" placeholder="Account number" {...RULES.account} />
            </div>
          ))}

          <div style={{ margin: '18px 0' }}>
            <Checkbox label="Email me a receipt" defaultChecked />
          </div>
          <Note icon={ShieldCheck}>
            {t("Payments are processed by a PCI compliant gateway (Stripe). Card numbers never touch our servers.")}
          </Note>
          <div className="row row--between" style={{ marginTop: 24 }}>
            <BackLink />
            <Button type="submit">{t("Pay now")}</Button>
          </div>
        </form>

        <aside className="stack">
          <div className="card card--shadow">
            <p className="eyebrow">{t("Order summary")}</p>
            <h2 className="card-title" style={{ marginTop: 10 }}>
              {t(order.title)}
            </h2>
            <p className="muted small" style={{ margin: '6px 0 16px' }}>
              {t(order.when)}
            </p>
            <hr className="divider" style={{ margin: '0 0 14px' }} />
            <SummaryLines lines={order.lines} total={money(order.total)} />
          </div>
          <div className="card">
            <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>
              {t("Fee schedule")}
            </h2>
            <SummaryLines lines={FEE_SCHEDULE} />
            <p className="muted small" style={{ marginTop: 10 }}>
              {t("Free services skip this step.")}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

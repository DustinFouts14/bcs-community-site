import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Clock, Mail, MapPin, Phone, Search } from 'lucide-react';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { Card } from '../components/ui.jsx';
import { useMember } from '../data/account.js';
import { useT } from '../lib/i18n.js';

const FAQ = [
  [
    'How do I cancel or change a booking?',
    'Go to My Bookings and choose Modify or Cancel. Event space can be cancelled for free up to 14 days before your date, and the time is released for others right away.',
  ],
  [
    'Are classes really free?',
    'Most are. Some arts classes charge $8 to $15 to cover supplies. The price is on every class card, and free classes skip the payment step.',
  ],
  [
    'Who can request home care or rides?',
    'Older adults, neighbors with disabilities and their families. Rides are free for riders 65 and older, and home care is on a sliding scale.',
  ],
  [
    'Can I donate without my name being shown?',
    'Yes. Tick “Give anonymously” on the Donate page. Your name never appears on the Wall of Neighbors or in reports.',
  ],
  [
    'How do I become a volunteer driver?',
    'Apply on the Volunteer page and choose Driving. You need a valid license and insurance, and you agree to a background check.',
  ],
  [
    'What is your privacy notice?',
    'We only collect what we need to provide services. Care and payment details are encrypted and only shared with staff who need them. You can download or delete your data from your profile.',
    'privacy',
  ],
  [
    'Is the site accessible?',
    'We follow WCAG 2.1 AA. Every page works with a keyboard and screen readers, in English and Spanish. Tell us if anything gets in your way.',
    'accessibility',
  ],
];

/* Figma: 10.5 Support and Contact. FAQ search filters the questions. */
export default function Support() {
  const t = useT();
  const member = useMember();
  const [query, setQuery] = useState('');
  const [sent, setSent] = useState(false);
  const { hash } = useLocation();
  const q = query.trim().toLowerCase();
  // The frame shows five questions. Privacy and Accessibility appear when a footer link targets them or a search matches.
  const shown = q
    ? FAQ.filter(([qq, a]) => (qq + a).toLowerCase().includes(q))
    : FAQ.filter(([, , id]) => !id || hash === `#${id}`);

  return (
    <>
      <section className="help-hero">
        <div className="container">
          <h1 className="page-title">{t("How can we help?")}</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            {t("Answers in English and Spanish. Se habla español.")}
          </p>
          <div className="help-search" role="search">
            <Search size={18} aria-hidden="true" />
            <label htmlFor="faq-search" className="sr-only">
              {t("Search questions")}
            </label>
            <input
              id="faq-search"
              type="search"
              placeholder={t("Search questions, like “cancel a booking”")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="container page">
        <div className="layout-aside layout-aside--wide" style={{ gridTemplateColumns: 'minmax(0, 1fr) 360px' }}>
          <section aria-labelledby="faq-title">
            <h2 id="faq-title" className="section-title" style={{ marginBottom: 16 }}>
              {t("Frequently asked questions")}
            </h2>
            <div className="stack" style={{ '--stack': '12px' }}>
              {shown.map(([question, answer, id], i) => (
                <details key={question} id={id} className="card faq" open={(i === 0 && !q) || (id && hash === `#${id}`)}>
                  <summary>
                    {t(question)}
                    <ChevronRight size={18} aria-hidden="true" />
                  </summary>
                  <p>{t(answer)}</p>
                </details>
              ))}
              {!shown.length && <p className="muted">{t("No questions match “")}{t(query)}{t("”. Send us a message instead.")}</p>}
            </div>
          </section>

          <aside className="stack">
            <form
              id="contact"
              className="card card--shadow stack"
              style={{ '--stack': '14px' }}
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <h2 className="display" style={{ fontSize: 24 }}>
                {t("Send us a message")}
              </h2>
              <Field label="Name" value={member.name} autoComplete="name" required />
              <Field label="Email" value={member.email} inputType="email" autoComplete="email" required />
              <Field type="select" label="Topic" value="Bookings and payments" options={['Bookings and payments', 'Classes', 'Home care and rides', 'Donations', 'Volunteering', 'Something else']} />
              <Field type="textarea" label="Message" value={t("How do I add a caregiver to my mom’s ride?")} required minLength={10} />
              <Button type="submit" block disabled={sent}>
                {t(sent ? 'Message sent' : 'Send message')}
              </Button>
              <p className="muted small" role="status">
                {t(sent ? 'Thanks! We’ll reply within one business day.' : 'Staff reply within one business day.')}
              </p>
            </form>
            <Card title="Visit or call">
              <ul className="plain meta-list" style={{ color: 'var(--color-ink)' }}>
                <li>
                  <MapPin size={15} aria-hidden="true" /> {t("200 Main St, Ames, IA 50010")}
                </li>
                <li>
                  <Phone size={15} aria-hidden="true" /> <a href="tel:+15155550100">(515) 555-0100</a>
                </li>
                <li>
                  <Clock size={15} aria-hidden="true" /> {t("Mon to Fri, 8 AM to 6 PM")}
                </li>
                <li>
                  <Mail size={15} aria-hidden="true" /> <a href="mailto:hello@bestcommunity.org">{t("hello@bestcommunity.org")}</a>
                </li>
              </ul>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}

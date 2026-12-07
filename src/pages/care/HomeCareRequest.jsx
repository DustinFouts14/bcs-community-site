import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDate, isISODate } from '../../lib/dates.js';
import { formValues } from '../../lib/format.js';
import { addBooking } from '../../data/activity.js';
import { Repeat, ShieldCheck } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { ChipGroup, MultiChipGroup } from '../../components/Chip.jsx';
import { Card, Note, PageHead, RadioCards } from '../../components/ui.jsx';
import { useT } from '../../lib/i18n.js';

/* Figma: 5.1 Home Care Request */
export default function HomeCareRequest() {
  const t = useT();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState('Recurring');
  const [saved, setSaved] = useState(false);

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Home Care', '/home-care'], ['Request care']]}
        title="Request home care"
        lead="Companion and personal care visits for older adults and neighbors with disabilities. Only care coordinators can see what you share here."
      />

      <div className="layout-aside">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const v = formValues(e.currentTarget);
            const client = v['Client name'].trim() || 'your loved one';
            const recurring = schedule === 'Recurring';
            const date = recurring ? v['Start date'] : v['Visit date'];
            const start = v['Visit window'].split(' to ')[0];
            addBooking(
              {
                key: `care-${client.split(' ')[0].toLowerCase()}`,
                kind: 'Home care',
                icon: 'home',
                title: `${recurring ? 'Companion visits' : 'Care visit'} for ${client}`,
                meta: recurring ? `${v.Days} · ${start} · Starts ${formatDate(date, { year: false })}` : `${formatDate(date, { year: false })} · ${start}`,
                status: ['Requested', 'gold'],
                actions: ['details', 'cancel'],
                date,
                change: '/home-care',
                details: `A care coordinator calls within 1 business day to match a caregiver who speaks ${v['Preferred language']}.`,
              },
              { request: `Home care for ${client}` },
            );
            navigate('/my-bookings', { state: { added: `Home care for ${client} requested. A coordinator will call within 1 business day.` } });
          }}
        >
          <Card title="About the client">
            <p className="field__label" style={{ marginBottom: 8 }}>
              {t("Who needs care?")}
            </p>
            <RadioCards
              name="Who needs care?"
              defaultValue="family"
              options={[
                { value: 'me', title: 'Myself' },
                { value: 'family', title: 'A family member' },
                { value: 'other', title: 'Someone I help' },
              ]}
            />
            <div className="form-grid form-grid--3" style={{ marginTop: 16 }}>
              <Field label="Client name" value="Rosa Lopez" required minLength={2} />
              <Field label="Age" value="78" inputMode="numeric" pattern="\d{1,3}" title="Age in years" />
              <Field label="Phone" value="(515) 555-0188" inputType="tel" required pattern="[\d\s().+\-]{10,}" title="A 10 digit phone number, like (515) 555-0142" />
              <Field className="span-all" label="Home address" value="412 Oak St, Ames, IA 50010" required minLength={5} />
            </div>
            <p className="field__label" style={{ margin: '16px 0 8px' }}>
              {t("Care needs")}
            </p>
            <MultiChipGroup
              label="Care needs"
              options={['Companionship', 'Meal prep', 'Medication reminders', 'Light housekeeping', 'Bathing and dressing', 'Errands']}
              defaultSelected={['Companionship', 'Meal prep', 'Medication reminders']}
            />
            <div className="form-grid" style={{ marginTop: 16 }}>
              <Field type="select" label="Mobility" value="Uses a walker" options={['Walks without help', 'Uses a cane', 'Uses a walker', 'Uses a wheelchair']} />
              <Field type="select" label="Preferred language" value="Spanish" options={['English', 'Spanish']} />
              <Field className="span-all" type="textarea" label="Anything else we should know?" value="Prefers morning visits. Has a small, friendly dog." />
            </div>
          </Card>

          <Card title="Schedule">
            <ChipGroup label="Visit type" options={['One time', 'Recurring']} value={schedule} onChange={setSchedule} />
            <div className="form-grid" style={{ marginTop: 16 }}>
              <Field
                type="date"
                label={schedule === 'Recurring' ? 'Start date' : 'Visit date'}
                value={isISODate(params.get('date')) ? params.get('date') : '2026-11-02'}
                required
                min="2026-10-30"
              />
              {t(schedule === 'Recurring' ? (
                <Field type="select" label="Days" value="Mon, Wed, Fri" options={['Mon, Wed, Fri', 'Tue, Thu', 'Every weekday', 'Weekends']} />
              ) : (
                <div />
              ))}
              <Field type="select" label="Visit window" value="9:00 AM to 11:00 AM" options={['9:00 AM to 11:00 AM', '1:00 PM to 3:00 PM', '5:00 PM to 7:00 PM']} />
              {t(schedule === 'Recurring' && (
                <Field type="select" label="Ends" value="After 12 weeks" options={['After 4 weeks', 'After 12 weeks', 'No end date']} />
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <Note icon={ShieldCheck}>{t("Your care details are encrypted and visible to care coordinators only.")}</Note>
            </div>
            <div className="row row--end" style={{ marginTop: 20 }}>
              {t(saved && <span className="muted small" role="status">{t("Draft saved")}</span>)}
              <Button variant="secondary" onClick={() => setSaved(true)}>
                {t("Save draft")}
              </Button>
              <Button type="submit">{t("Submit care request")}</Button>
            </div>
          </Card>
        </form>

        <aside className="stack">
          <Card title="What happens next">
            <ol className="numbered">
              <li>
                <span className="numbered__n">1</span>{t("A care coordinator reviews your request within one business day.")}
              </li>
              <li>
                <span className="numbered__n">2</span>{t("We match a caregiver who fits your needs and language.")}
              </li>
              <li>
                <span className="numbered__n">3</span>{t("You and the caregiver both get a confirmation and visit reminders.")}
              </li>
            </ol>
          </Card>
          <Card title="Cost">
            <p className="muted small">{t("Sliding scale based on household income. No one is turned away for inability to pay.")}</p>
          </Card>
          <div className="card card--soft">
            <p className="row strong" style={{ gap: 10 }}>
              <Repeat size={18} className="text-primary" aria-hidden="true" /> {t("Need a ride too?")}
            </p>
            <p className="muted small" style={{ margin: '8px 0 14px' }}>
              {t("Book a caregiver and a ride together with the Care and Ride Bundle.")}
            </p>
            <Button to="/bundles/care-and-ride" variant="secondary" size="small">
              {t("Book a bundle")}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

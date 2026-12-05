import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Info } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Field from '../../components/Field.jsx';
import { MultiChipGroup } from '../../components/Chip.jsx';
import { Card, Checkbox, Note, PageHead } from '../../components/ui.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS = ['Morning', 'Afternoon', 'Evening'];
const START = new Set(['Morning-Thu', 'Morning-Sat', 'Afternoon-Sat', 'Evening-Tue', 'Evening-Thu']);

/* Figma: 8.1 Volunteer Sign Up */
export default function VolunteerSignUp() {
  const navigate = useNavigate();
  const [avail, setAvail] = useState(START);
  const toggle = (key) =>
    setAvail((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  return (
    <div className="container page">
      <PageHead
        crumbs={[['Home', '/'], ['Volunteer', '/volunteer'], ['Apply']]}
        title="Volunteer with us"
        lead="Teach a class, drive a neighbor, give care or help at events. You choose the shifts."
      />

      <div className="layout-aside">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/success/volunteer-application');
          }}
        >
          <Card title="About you">
            <div className="form-grid">
              <Field label="Full name" value="Daniel Ortiz" autoComplete="name" />
              <Field label="Email" value="daniel.ortiz@email.com" inputType="email" autoComplete="email" />
              <Field label="Phone" value="(515) 555-0107" inputType="tel" autoComplete="tel" />
              <Field type="select" label="Languages" value="English and Spanish" options={['English', 'Spanish', 'English and Spanish']} />
            </div>
          </Card>

          <Card title="How would you like to help?">
            <MultiChipGroup
              label="Roles"
              options={['Teaching', 'Driving', 'Caregiving', 'Event setup', 'Kitchen help', 'Office help']}
              defaultSelected={['Teaching', 'Driving']}
            />
            <h3 className="strong" style={{ margin: '20px 0 12px' }}>
              When are you available?
            </h3>
            <div className="avail" role="group" aria-label="Weekly availability">
              <span />
              {DAYS.map((d) => (
                <span key={d} className="avail__day">
                  {d}
                </span>
              ))}
              {SLOTS.map((slot) => (
                <FragmentRow key={slot} slot={slot} avail={avail} toggle={toggle} />
              ))}
            </div>
          </Card>

          <Card>
            <div className="checks">
              <Checkbox label="I have a valid driver’s license and insurance" defaultChecked />
              <Checkbox label="I agree to a background check" hint="Required for driving and home care roles." defaultChecked required />
            </div>
            <div className="row row--end" style={{ marginTop: 20 }}>
              <Button type="submit">Submit application</Button>
            </div>
          </Card>
        </form>

        <aside className="stack">
          <Card title="How it works">
            <ol className="numbered">
              {[
                'Apply with your skills and availability.',
                'Staff review and approve your application before scheduling.',
                'Pick shifts that fit your week.',
                'Log your hours and see your impact.',
              ].map((s, i) => (
                <li key={s}>
                  <span className="numbered__n">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </Card>
          <Note icon={Info}>Applications reach an admin for approval before you can be scheduled.</Note>
        </aside>
      </div>
    </div>
  );
}

function FragmentRow({ slot, avail, toggle }) {
  return (
    <>
      <span>{slot}</span>
      {DAYS.map((d) => {
        const key = `${slot}-${d}`;
        const on = avail.has(key);
        return (
          <button key={key} type="button" aria-pressed={on} aria-label={`${d} ${slot.toLowerCase()}`} onClick={() => toggle(key)}>
            {on && <Check size={14} aria-hidden="true" />}
          </button>
        );
      })}
    </>
  );
}

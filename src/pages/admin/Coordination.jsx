import { Accessibility } from 'lucide-react';
import Button from '../../components/Button.jsx';
import Badge from '../../components/Badge.jsx';
import { Avatar, Card } from '../../components/ui.jsx';
import { admin, staffState } from '../../data/account.js';

const DRIVERS = ['Daniel O. · Van 2', 'Sam P. · Sedan 1', 'Ben K. · Van 1', 'Unassigned'];

/* Figma: 5.2 and 6.2 Care and Ride Coordination */
export default function Coordination() {
  const [staff, setStaff] = staffState.use();
  const assigned = staff.assignedCaregiver;
  const setAssigned = (name) => setStaff({ assignedCaregiver: name });
  const rides = staff.rides;
  const setRides = (next) => setStaff({ rides: next });

  const setDriver = (i, driver) =>
    setRides(
      rides.map((r, j) =>
        j === i
          ? { ...r, driver, status: driver === 'Unassigned' ? ['Needs driver', 'gold'] : r.status[0] === 'Needs driver' ? ['Confirmed', 'green'] : r.status }
          : r,
      ),
    );

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Care and ride coordination</h1>
          <p className="page-lead" style={{ marginTop: 6 }}>
            Match caregivers, dispatch drivers and track every visit and ride.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', alignItems: 'start', gap: 24 }}>
        <Card title="Caregiver matching" action={<Badge tone="gold">New request</Badge>}>
          <div className="card--sand" style={{ padding: 16, borderRadius: 12 }}>
            <p className="strong">Rosa Lopez, 78 · 412 Oak St</p>
            <p className="muted small" style={{ marginTop: 6 }}>
              Companionship, meal prep, medication reminders · Mon, Wed, Fri 9 to 11 AM · Spanish · uses a walker
            </p>
          </div>
          <ul className="plain stack" style={{ '--stack': '12px', marginTop: 14 }}>
            {admin.caregivers.map((c, i) => (
              <li key={c.name} className={`match-card${i === 0 ? ' match-card--best' : ''}`}>
                <Avatar initials={c.initials} />
                <span style={{ flex: 1 }}>
                  <span className="row" style={{ gap: 8 }}>
                    <span className="strong">{c.name}</span>
                    <Badge tone="teal">{c.role}</Badge>
                  </span>
                  <span className="muted small">{c.meta}</span>
                </span>
                <span className="small strong text-success">{c.match}% match</span>
                {assigned === c.name ? (
                  <Badge tone="green">Assigned</Badge>
                ) : (
                  (i === 0 || assigned === null) && (
                    <Button size="small" variant={i === 0 ? 'primary' : 'secondary'} onClick={() => setAssigned(c.name)}>
                      Assign
                    </Button>
                  )
                )}
              </li>
            ))}
          </ul>
          <p className="muted small" style={{ marginTop: 12 }} role="status">
            {assigned ? `${assigned} is assigned. Rosa and the caregiver have been notified.` : 'Client and caregiver are both notified when you assign.'}
          </p>
        </Card>

        <Card title="Visit log">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client and caregiver</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {admin.visits.map(([date, who, status], i) => (
                  <tr key={i}>
                    <td className="strong">{date}</td>
                    <td>{who}</td>
                    <td>
                      <Badge tone={status[1]}>{status[0]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <section id="dispatch" className="card" style={{ marginTop: 24 }}>
        <div className="card-head">
          <h2 className="card-title">Ride dispatch · Thu, Nov 5</h2>
          <Badge tone="green">No double bookings</Badge>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Pick up</th>
                <th>Rider and trip</th>
                <th>Needs</th>
                <th>Driver and vehicle</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rides.map((r, i) => (
                <tr key={r.time}>
                  <td className="strong">{r.time}</td>
                  <td>{r.trip}</td>
                  <td>
                    <span className="meta">
                      {r.access && <Accessibility size={15} aria-hidden="true" />} {r.needs}
                    </span>
                  </td>
                  <td style={{ minWidth: 190 }}>
                    <label className="sr-only" htmlFor={`driver-${i}`}>
                      Driver for {r.time}
                    </label>
                    <select
                      id={`driver-${i}`}
                      className="field__input"
                      value={r.driver}
                      onChange={(e) => setDriver(i, e.target.value)}
                      style={{ minHeight: 40, padding: '8px 12px' }}
                    >
                      {DRIVERS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <Badge tone={r.status[1]}>{r.status[0]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small" style={{ marginTop: 12 }}>
          Riders get a text when a driver is assigned and when they are on the way.
        </p>
      </section>
    </>
  );
}

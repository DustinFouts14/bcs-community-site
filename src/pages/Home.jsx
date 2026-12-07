import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  Car,
  Gift,
  Heart,
  House,
  Image,
  Megaphone,
  Package,
  Repeat,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import Button from '../components/Button.jsx';
import Badge from '../components/Badge.jsx';
import Field from '../components/Field.jsx';
import { Photo } from '../components/ui.jsx';
import { eventSearch } from '../data/rooms.js';
import { rentalDates } from '../data/services.js';
import { isISODate } from '../lib/dates.js';
import { staffState } from '../data/account.js';
import { useLang } from '../lib/i18n.js';

/* Copy for 00 Home and 00 Inicio (Español). Spanish strings come from the Figma frame. */
const COPY = {
  en: {
    eyebrow: 'Bienvenidos. Welcome, neighbor.',
    title: 'Book a room, take a class, get a ride, or lend a hand.',
    lead: 'Every Best Community Service program in one place, in English and Spanish.',
    banner: 'Fall Fundraiser Dinner is Saturday, Nov 21 at 6 PM. Tickets and table sponsorships are open.',
    getTickets: 'Get tickets',
    helpTitle: 'What can we help you with?',
    helpLead: 'Pick a service to see availability, fees and how to sign up.',
    explore: 'Explore',
    comingUp: 'Coming up',
    seeAll: 'See all classes',
    photo: 'Photo',
    bundlesTitle: 'Save time with a bundle',
    ctaTitle: 'Your gift keeps neighbors connected.',
    ctaLead: 'Every $25 covers a round trip ride to a medical appointment.',
    donateNow: 'Donate now',
    volunteer: 'Volunteer with us',
  },
  es: {
    eyebrow: 'Bienvenidos, vecinos.',
    title: 'Reserva un salón, toma una clase, pide transporte o da una mano.',
    lead: 'Todos los programas de Best Community Service en un solo lugar, en inglés y en español.',
    banner:
      'La Cena de Recaudación de Otoño es el sábado 21 de noviembre a las 6 PM. Ya hay boletos y patrocinios de mesa disponibles.',
    getTickets: 'Pedir boletos',
    helpTitle: '¿En qué te podemos ayudar?',
    helpLead: 'Elige un servicio para ver disponibilidad, costos y cómo inscribirte.',
    explore: 'Ver más',
    comingUp: 'Próximamente',
    seeAll: 'Ver todas las clases',
    photo: 'Foto',
    bundlesTitle: 'Ahorra tiempo con un paquete',
    ctaTitle: 'Tu donativo mantiene unidos a los vecinos.',
    ctaLead: 'Cada $25 cubre un viaje de ida y vuelta a una cita médica.',
    donateNow: 'Donar ahora',
    volunteer: 'Hazte voluntario',
  },
};

const SERVICES = [
  { icon: Building2, to: '/events', en: ['Event Space', 'Weddings, meetings and memorials for up to 200 guests.'], es: ['Salones para eventos', 'Bodas, reuniones y servicios conmemorativos para hasta 200 invitados.'] },
  { icon: Package, to: '/equipment', en: ['Equipment Rental', 'Tables, chairs, linens and sound systems by the day.'], es: ['Renta de equipo', 'Mesas, sillas, mantelería y sonido por día.'] },
  { icon: Utensils, to: '/catering', en: ['Catering', 'Buffet and plated menus with dietary options.'], es: ['Banquetes', 'Menús de bufé y servidos, con opciones para dietas especiales.'] },
  { icon: BookOpen, to: '/classes', en: ['Classes', 'Spanish, arts and crafts, and painting taught by volunteers.'], es: ['Clases', 'Español, manualidades y pintura con maestros voluntarios.'] },
  { icon: House, to: '/home-care', en: ['Home Care', 'Companion and personal care visits for older and disabled neighbors.'], es: ['Cuidado en casa', 'Visitas de compañía y cuidado personal para adultos mayores y vecinos con discapacidad.'] },
  { icon: Car, to: '/rides', en: ['Rides', 'One way, round trip and recurring rides with wheelchair access.'], es: ['Transporte', 'Viajes de ida, ida y vuelta o recurrentes, con acceso para silla de ruedas.'] },
  { icon: Heart, to: '/donate', gold: true, en: ['Donate', 'Give once or monthly, with your name or anonymously.'], es: ['Donar', 'Dona una vez o cada mes, con tu nombre o en forma anónima.'] },
  { icon: Users, to: '/volunteer', en: ['Volunteer', 'Teach, drive or give care, on a schedule that fits you.'], es: ['Voluntariado', 'Enseña, maneja o cuida, en el horario que más te convenga.'] },
];

const FEATURED = [
  {
    icon: BookOpen, tone: 'teal', to: '/classes/conversational-spanish',
    en: { badge: 'Class', title: 'Conversational Spanish, Beginner', when: 'Tuesdays, 6:00 PM · Starts Nov 3', info: '8 of 15 seats left · Free', cta: 'Register' },
    es: { badge: 'Clase', title: 'Español conversacional, principiante', when: 'Martes, 6:00 PM · Empieza el 3 de nov', info: 'Quedan 8 de 15 lugares · Gratis', cta: 'Inscribirme' },
  },
  {
    icon: Image, tone: 'gold', to: '/classes/watercolor-landscapes',
    en: { badge: 'Class', title: 'Watercolor Landscapes', when: 'Saturdays, 10:00 AM · Starts Nov 7', info: '3 of 10 seats left · $15', cta: 'Register' },
    es: { badge: 'Clase', title: 'Paisajes en acuarela', when: 'Sábados, 10:00 AM · Empieza el 7 de nov', info: 'Quedan 3 de 10 lugares · $15', cta: 'Inscribirme' },
  },
  {
    icon: Star, tone: 'coral', to: '/success/fundraiser-tickets', event: true,
    en: { badge: 'Event', title: 'Fall Fundraiser Dinner', when: 'Sat, Nov 21 · 6:00 PM · Main Hall', info: '$40 per person', cta: 'Get tickets' },
    es: { badge: 'Evento', title: 'Cena de Recaudación de Otoño', when: 'sáb, 21 de nov · 6:00 PM · Salón Principal', info: '$40 por persona', cta: 'Pedir boletos' },
  },
];

const BUNDLES = [
  {
    icon: Gift, to: '/bundles/event-package',
    en: { badge: 'Save 10%', title: 'Plan the whole event at once', lead: 'Venue, equipment and catering in one checkout.', cta: 'Build a package' },
    es: { badge: 'Ahorra 10%', title: 'Planea todo tu evento de una vez', lead: 'Salón, equipo y banquete en un solo pago.', cta: 'Armar un paquete' },
  },
  {
    icon: Repeat, to: '/bundles/care-and-ride',
    en: { badge: 'Coordinated', title: 'A caregiver and a ride, scheduled together', lead: 'Ideal for medical appointments and errands.', cta: 'Request a bundle' },
    es: { badge: 'Coordinado', title: 'Un cuidador y un viaje, programados juntos', lead: 'Ideal para citas médicas y mandados.', cta: 'Solicitar paquete' },
  },
];

export default function Home() {
  const lang = useLang();
  const t = COPY[lang];
  const [staff] = staffState.use();
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="hero__eyebrow">{t.eyebrow}</p>
          <h1 className="hero__title">{t.title}</h1>
          <p className="hero__lead">{t.lead}</p>
          <ServiceSearch lang={lang} />
        </div>
      </section>

      <div className="announcement">
        <div className="container row row--between">
          <p className="row" style={{ gap: 12 }}>
            <Megaphone size={18} aria-hidden="true" />
            {lang === 'en' && staff.published ? staff.published : t.banner}
          </p>
          <Link to="/success/fundraiser-tickets" className="text-link">
            {t.getTickets}
          </Link>
        </div>
      </div>

      <div className="container home-sections">
        <section>
          <h2 className="section-title section-title--lg">{t.helpTitle}</h2>
          <p className="page-lead" style={{ marginTop: 6 }}>
            {t.helpLead}
          </p>
          <div className="grid-4" style={{ marginTop: 28 }}>
            {SERVICES.map((s) => {
              const [title, desc] = s[lang];
              const Icon = s.icon;
              return (
                <Link key={s.to} to={s.to} className="card service-card">
                  <span className={`icon-circle${s.gold ? ' icon-circle--gold' : ''}`} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3 className="service-card__title">{title}</h3>
                  <p className="muted small">{desc}</p>
                  <span className="text-link">
                    {t.explore} <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <div className="row row--between">
            <h2 className="section-title section-title--lg">{t.comingUp}</h2>
            <Link to="/classes" className="text-link">
              {t.seeAll}
            </Link>
          </div>
          <div className="grid-3" style={{ marginTop: 28 }}>
            {FEATURED.map((f) => {
              const c = f[lang];
              return (
                <article key={f.to} className="card feature-card">
                  <Link to={f.to} tabIndex={-1} aria-hidden="true">
                    <Photo icon={f.icon} tone={f.tone} label={t.photo} height={185} style={{ borderRadius: 0 }} />
                  </Link>
                  <div className="feature-card__body">
                    <Badge tone={f.event ? 'gold' : 'teal'}>{c.badge}</Badge>
                    <h3 className="feature-card__title">{c.title}</h3>
                    <ul className="meta-list plain">
                      <li>
                        <CalendarDays size={15} aria-hidden="true" /> {c.when}
                      </li>
                      <li>
                        <Users size={15} aria-hidden="true" /> {c.info}
                      </li>
                    </ul>
                    <Button to={f.to} variant="secondary" size="small" style={{ marginTop: 18 }}>
                      {c.cta}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="section-title section-title--lg">{t.bundlesTitle}</h2>
          <div className="grid-2" style={{ marginTop: 28, gap: 24, alignItems: 'start' }}>
            {BUNDLES.map((b) => {
              const c = b[lang];
              const Icon = b.icon;
              return (
                <div key={b.to} className="card card--soft bundle-card">
                  <div className="row">
                    <span className="icon-circle icon-circle--white" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <Badge tone="gold">{c.badge}</Badge>
                  </div>
                  <h3 className="bundle-card__title">{c.title}</h3>
                  <p className="muted">{c.lead}</p>
                  <Button to={b.to} size="small" style={{ marginTop: 18 }}>
                    {c.cta}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="cta-band">
          <div>
            <h2 className="cta-band__title">{t.ctaTitle}</h2>
            <p>{t.ctaLead}</p>
          </div>
          <div className="row row--wrap">
            <Button to="/donate" variant="accent">
              {t.donateNow}
            </Button>
            <Button to="/volunteer" variant="on-dark">
              {t.volunteer}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

/* Figma: Service Search Widget (component set 3:327), Tab = Events | Equipment | Catering | Classes | Home Care | Rides.
 * Each tab's search button opens that service with what was picked: the Events and Equipment tabs
 * fill the shared event search and rental dates, the others pass their choices in the URL.
 * Fields: [type, label, value, options, name]. Spanish select options line up with the English ones. */
const SEARCH_TABS = [
  {
    icon: Building2, to: '/events',
    en: { tab: 'Events', cta: 'Search venues', fields: [['select', 'Event type', 'Wedding', ['Wedding', 'Meeting', 'Memorial', 'Party'], 'eventType'], ['date', 'Date', '2026-11-21', null, 'date'], ['text', 'Guests', '120 guests', null, 'guests']] },
    es: { tab: 'Eventos', cta: 'Buscar salones', fields: [['select', 'Tipo de evento', 'Boda', ['Boda', 'Reunión', 'Servicio conmemorativo', 'Fiesta'], 'eventType'], ['date', 'Fecha', '2026-11-21', null, 'date'], ['text', 'Invitados', '120 invitados', null, 'guests']] },
  },
  {
    icon: Package, to: '/equipment',
    en: { tab: 'Equipment', cta: 'Check availability', fields: [['date', 'Pick up', '2026-11-20', null, 'pickUp'], ['date', 'Return', '2026-11-22', null, 'returnDate'], ['select', 'Delivery', 'Pick up at the center', ['Pick up at the center', 'Deliver and set up'], 'delivery']] },
    es: { tab: 'Equipo', cta: 'Ver disponibilidad', fields: [['date', 'Recoger', '2026-11-20', null, 'pickUp'], ['date', 'Devolver', '2026-11-22', null, 'returnDate'], ['select', 'Entrega', 'Recoger en el centro', ['Recoger en el centro', 'Entrega e instalación'], 'delivery']] },
  },
  {
    icon: Utensils, to: '/catering',
    en: { tab: 'Catering', cta: 'See menus', fields: [['date', 'Event date', '2026-11-21', null, 'date'], ['text', 'Guests', '120 guests', null, 'guests'], ['select', 'Dietary needs', 'Any', ['Any', 'Vegetarian', 'Vegan', 'Gluten free', 'Dairy free', 'Halal'], 'diet']] },
    es: { tab: 'Banquetes', cta: 'Ver menús', fields: [['date', 'Fecha del evento', '2026-11-21', null, 'date'], ['text', 'Invitados', '120 invitados', null, 'guests'], ['select', 'Dieta', 'Cualquiera', ['Cualquiera', 'Vegetariana', 'Vegana', 'Sin gluten', 'Sin lácteos', 'Halal'], 'diet']] },
  },
  {
    icon: BookOpen, to: '/classes',
    en: { tab: 'Classes', cta: 'Find classes', fields: [['select', 'Class type', 'All classes', ['All classes', 'Spanish', 'Arts and crafts', 'Painting'], 'type'], ['select', 'Dates', 'November and December', ['November and December', 'November', 'December'], 'dates'], ['select', 'Level', 'All levels', ['All levels', 'Beginner', 'Intermediate'], 'level']] },
    es: { tab: 'Clases', cta: 'Buscar clases', fields: [['select', 'Tipo de clase', 'Todas', ['Todas', 'Español', 'Manualidades', 'Pintura'], 'type'], ['select', 'Fechas', 'Noviembre y diciembre', ['Noviembre y diciembre', 'Noviembre', 'Diciembre'], 'dates'], ['select', 'Nivel', 'Todos los niveles', ['Todos los niveles', 'Principiante', 'Intermedio'], 'level']] },
  },
  {
    icon: House, to: '/home-care',
    en: { tab: 'Home Care', cta: 'Request care', fields: [['select', 'Who needs care?', 'A family member', ['Myself', 'A family member', 'Someone I help'], 'who'], ['date', 'Start date', '2026-11-02', null, 'date'], ['select', 'Visits', 'Recurring', ['One time', 'Recurring'], 'visits']] },
    es: { tab: 'Cuidado en casa', cta: 'Pedir cuidado', fields: [['select', '¿Quién necesita cuidado?', 'Un familiar', ['Yo', 'Un familiar', 'Alguien a quien ayudo'], 'who'], ['date', 'Fecha de inicio', '2026-11-02', null, 'date'], ['select', 'Visitas', 'Recurrentes', ['Una vez', 'Recurrentes'], 'visits']] },
  },
  {
    icon: Car, to: '/rides',
    en: { tab: 'Rides', cta: 'Request a ride', fields: [['text', 'Pick up', '412 Oak St, Ames', null, 'from'], ['text', 'Drop off', 'Mary Greeley Medical Center', null, 'to'], ['date', 'Date', '2026-11-05', null, 'date']] },
    es: { tab: 'Transporte', cta: 'Pedir transporte', fields: [['text', 'Recoger en', '412 Oak St, Ames', null, 'from'], ['text', 'Llevar a', 'Mary Greeley Medical Center', null, 'to'], ['date', 'Fecha', '2026-11-05', null, 'date']] },
  },
];

/** Reads the form, turning Spanish select choices into the English values the pages use. */
function readSearch(form, tab, lang) {
  const data = new FormData(form);
  const out = {};
  tab.en.fields.forEach(([type, , , enOptions, name], i) => {
    let v = String(data.get(name) ?? '');
    if (type === 'select' && lang === 'es') v = enOptions[tab.es.fields[i][3].indexOf(v)] ?? v;
    out[name] = v;
  });
  return out;
}

const guestsFrom = (text) => parseInt(String(text).replace(/\D/g, ''), 10) || undefined;

function ServiceSearch({ lang }) {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const tab = SEARCH_TABS[active];
  const c = tab[lang];
  // Dates already picked elsewhere on the site show here too.
  const live =
    tab.to === '/events' || tab.to === '/catering'
      ? { date: eventSearch.get().date }
      : tab.to === '/equipment'
        ? { pickUp: rentalDates.get().pickUp, returnDate: rentalDates.get().returnDate }
        : {};

  const submit = (e) => {
    e.preventDefault();
    const v = readSearch(e.currentTarget, tab, lang);
    if (tab.to === '/events') {
      eventSearch.set({ eventType: v.eventType, ...(isISODate(v.date) && { date: v.date }), ...(guestsFrom(v.guests) && { guests: guestsFrom(v.guests) }) });
      navigate('/events');
    } else if (tab.to === '/catering') {
      eventSearch.set({ ...(isISODate(v.date) && { date: v.date }), ...(guestsFrom(v.guests) && { guests: guestsFrom(v.guests) }) });
      navigate('/catering');
    } else if (tab.to === '/equipment') {
      if (isISODate(v.pickUp) && isISODate(v.returnDate)) rentalDates.set({ pickUp: v.pickUp, returnDate: v.returnDate });
      navigate('/equipment');
    } else if (tab.to === '/classes') {
      const q = new URLSearchParams();
      if (v.type !== 'All classes') q.set('type', v.type);
      if (v.dates !== 'November and December') q.set('dates', v.dates);
      if (v.level !== 'All levels') q.set('level', v.level);
      navigate(`/classes${q.size ? `?${q}` : ''}`);
    } else {
      navigate(isISODate(v.date) ? `${tab.to}?date=${v.date}` : tab.to);
    }
  };

  return (
    <div className="search-widget">
      <div className="tabs search-widget__tabs" role="tablist" aria-label="Services">
        {SEARCH_TABS.map((t, i) => {
          const Icon = t.icon;
          return (
            <button
              key={t.to}
              type="button"
              role="tab"
              id={`search-tab-${i}`}
              aria-selected={i === active}
              aria-controls="search-panel"
              onClick={() => setActive(i)}
            >
              <Icon size={17} aria-hidden="true" />
              {t[lang].tab}
            </button>
          );
        })}
      </div>
      <form id="search-panel" role="tabpanel" aria-labelledby={`search-tab-${active}`} className="search-widget__panel" onSubmit={submit}>
        {c.fields.map(([type, label, value, options, name]) => (
          <Field key={`${active}-${label}`} type={type} label={label} value={live[name] ?? value} options={options ?? []} name={name} lang={lang} />
        ))}
        <Button type="submit">{c.cta}</Button>
      </form>
    </div>
  );
}

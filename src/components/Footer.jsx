import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const PATHS = [
  ['/events', '/equipment', '/catering', '/classes', '/home-care', '/rides'],
  ['/donate', '/volunteer', '/bundles/event-package'],
  ['/support', '/support#contact', '/support#privacy', '/support#accessibility'],
];

const TEXT = {
  en: {
    titles: ['Services', 'Get involved', 'Help'],
    links: [
      ['Event Space', 'Equipment Rental', 'Catering', 'Classes', 'Home Care', 'Rides'],
      ['Donate', 'Volunteer', 'Event Packages'],
      ['Support and FAQ', 'Contact us', 'Privacy notice', 'Accessibility'],
    ],
    about: 'A local nonprofit connecting neighbors with event space, classes, care, rides and volunteer opportunities.',
    legal: '© 2026 Best Community Service. A 501(c)(3) nonprofit.',
  },
  es: {
    titles: ['Servicios', 'Participa', 'Ayuda'],
    links: [
      ['Salones para eventos', 'Renta de equipo', 'Banquetes', 'Clases', 'Cuidado en casa', 'Transporte'],
      ['Donar', 'Voluntariado', 'Paquetes para eventos'],
      ['Ayuda y preguntas frecuentes', 'Contáctanos', 'Aviso de privacidad', 'Accesibilidad'],
    ],
    about:
      'Una organización local sin fines de lucro que conecta a los vecinos con salones, clases, cuidado, transporte y voluntariado.',
    legal: '© 2026 Best Community Service. Organización sin fines de lucro 501(c)(3).',
  },
};

/** Figma: Site Footer (component 2:110). Spanish copy from the 00 Inicio (Español) frame. */
export default function Footer({ lang = 'en' }) {
  const t = TEXT[lang];
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__cols">
          <div>
            <Link to={lang === 'es' ? '/es' : '/'} className="brand">
              <span className="brand__mark brand__mark--accent">
                <Heart size={20} aria-hidden="true" />
              </span>
              <span className="brand__name">Best Community Service</span>
            </Link>
            <p className="site-footer__about">{t.about}</p>
          </div>
          {t.titles.map((title, c) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {t.links[c].map((label, i) => (
                  <li key={label}>
                    <Link to={PATHS[c][i]}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="site-footer__bottom">
          <span>{t.legal}</span>
          <span>
            WCAG 2.1 AA · <Link to="/">English</Link> | <Link to="/es">Español</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

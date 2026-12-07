import { LogIn } from 'lucide-react';
import Button from '../../components/Button.jsx';
import { PageHead } from '../../components/ui.jsx';
import { useT } from '../../lib/i18n.js';

/** Shown on member pages (My Bookings, Profile) after signing out. */
export default function SignedOut({ what }) {
  const t = useT();
  return (
    <div className="container container--narrow page">
      <PageHead title="You’re signed out" lead={`Sign in to see ${what}.`} />
      <div className="card row row--between row--wrap" style={{ gap: 16 }}>
        <p className="row" style={{ gap: 12 }}>
          <LogIn size={22} aria-hidden="true" className="text-primary" />
          {t("Your bookings, requests and gifts are saved and come back when you sign in.")}
        </p>
        <div className="row">
          <Button to="/sign-in/create-account" variant="secondary">
            {t("Create account")}
          </Button>
          <Button to="/sign-in">{t("Sign in")}</Button>
        </div>
      </div>
    </div>
  );
}

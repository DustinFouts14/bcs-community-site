import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useT } from '../../lib/i18n.js';

/** Shared two-panel frame for 10.1 Sign In and 10.1.1 Create Account. */
export default function AuthShell({ tab, aside, children }) {
  const t = useT();
  return (
    <div className="container page">
      <div className="auth">
        <div className="auth__aside">
          <span className="brand__mark brand__mark--accent" style={{ width: 48, height: 48 }} aria-hidden="true">
            <Heart size={22} />
          </span>
          {t(aside)}
        </div>
        <div className="auth__main">
          <nav className="tabs" aria-label={t("Account")} style={{ marginBottom: 24 }}>
            <Link to="/sign-in" aria-current={tab === 'sign-in' ? 'page' : undefined}>
              {t("Sign in")}
            </Link>
            <Link to="/sign-in/create-account" aria-current={tab === 'create' ? 'page' : undefined}>
              {t("Create account")}
            </Link>
          </nav>
          {children}
        </div>
      </div>
    </div>
  );
}

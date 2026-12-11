import { Moon, Sun } from 'lucide-react';
import React, { useId } from 'react';
import type { CurrentUser } from '../api/types';
import { useCurrentUser } from '../auth/AuthProvider';
import { signOut } from '../auth/keycloak';
import { useTheme, type Theme } from '../hooks/useTheme';
import styles from './Navbar.module.css';
import ui from './ui.module.css';

interface NavbarProps {
  onHomeClick: () => void;
}

const ROLE_LABELS: Record<CurrentUser['roles'][number], string> = {
  admin: 'admin',
  triager: 'triager',
  viewer: 'viewer',
};

const THEME_OPTIONS: { theme: Theme; label: string; icon: React.ReactNode }[] = [
  { theme: 'light', label: 'Light theme', icon: <Sun size={15} strokeWidth={1.75} aria-hidden="true" /> },
  { theme: 'dark', label: 'Dark theme', icon: <Moon size={15} strokeWidth={1.75} aria-hidden="true" /> },
];

// The dashboard shows only the strongest role; roles come from the server in this order.
function describeRole(user: CurrentUser): string {
  const role = user.roles[0];
  return role ? ROLE_LABELS[role] : 'no role';
}

/** The logo, also the favicon: a small bug on a violet-to-cobalt tile. */
export const BrandMark: React.FC<{ size?: number }> = ({ size = 24 }) => {
  // Each mark needs its own gradient id, or a second mark on the page would borrow the first one's.
  const gradientId = useId();
  const brandFill = `url(#${gradientId})`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--color-brand-start)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-brand-end)' }} />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="7" fill={brandFill} />
      {/* The bug is drawn on the full grid and shrunk around the centre, so the tile keeps some air around it. */}
      <g transform="translate(1.8 1.8) scale(0.85)">
        <g fill="var(--color-on-brand)" stroke="var(--color-on-brand)" strokeWidth="1.4" strokeLinecap="round">
          <path d="M11 6.6c-.3-.9-.9-1.5-1.7-1.8M13 6.6c.3-.9.9-1.5 1.7-1.8" fill="none" />
          <circle cx="12" cy="8" r="1.8" stroke="none" />
          <path d="M8.4 12 6.2 10.6M8.1 14.8H5.7M8.4 17.6 6.2 19M15.6 12l2.2-1.4M15.9 14.8h2.4M15.6 17.6l2.2 1.4" fill="none" />
          <ellipse cx="12" cy="14.8" rx="3.9" ry="4.4" stroke="none" />
        </g>
        {/* The parting of the wings, in the tile's colour. */}
        <path d="M12 11.2v7.4" stroke={brandFill} strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** The top bar: the wordmark, the one section, the user, the theme switch and sign-out. */
export const Navbar: React.FC<NavbarProps> = ({ onHomeClick }) => {
  const user = useCurrentUser();
  const { theme, setTheme } = useTheme();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button type="button" className={styles.brand} onClick={onHomeClick} aria-label="SDU AI Lab Bug Reporter, back to the reports">
          <BrandMark />
          <span className={styles.brandScope}>SDU /</span>
          <span className={styles.brandName}>AI Lab Bug Reporter</span>
        </button>

        <nav className={styles.nav} aria-label="Sections">
          <button type="button" className={styles.navLink} aria-current="page" onClick={onHomeClick}>
            <span className={styles.navDot} aria-hidden="true" />
            Reports
          </button>
        </nav>

        <div className={styles.user}>
          <div className={styles.userName}>
            <span className={styles.userLogin}>{user.username}</span>
            <span className={styles.role}>{describeRole(user)}</span>
          </div>
          <div role="group" aria-label="Theme" className={styles.themeSwitch}>
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.theme}
                type="button"
                className={styles.themeOption}
                aria-pressed={theme === option.theme}
                aria-label={option.label}
                title={option.label}
                onClick={() => setTheme(option.theme)}
              >
                {option.icon}
              </button>
            ))}
          </div>
          <button type="button" className={ui.buttonGhost} onClick={() => void signOut()}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
};

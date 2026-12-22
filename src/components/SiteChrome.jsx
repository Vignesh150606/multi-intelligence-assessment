import { useEffect } from 'react';
import { BookOpen, ChartNoAxesColumn, History, House, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cloudflareDemo } from '../utils/api';
import Logo from './Logo';

const sections = [
  { to: '/dashboard', label: 'Home', Icon: House, paths: ['/dashboard'] },
  { to: '/topic-select', label: 'Study', Icon: BookOpen, paths: ['/topic-select', '/textbook-learn', '/learning', '/practice', '/exam-results/baseline', '/exam-results/final'] },
  { to: '/results', label: 'My progress', Icon: ChartNoAxesColumn, paths: ['/results'] },
  ...(cloudflareDemo ? [{ to: '/history', label: 'Lesson history', Icon: History, paths: ['/history', '/compare'] }] : []),
];

export function Brand({ to }) {
  return <Link className="brand" to={to} data-assessment-navigation aria-label="MIA, Multi Intelligence Assessment, home">
    <Logo /><span>Multi Intelligence<br />Assessment</span>
  </Link>;
}

export function Frame({ user, onLogout, children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  // Timed work gets a bare header, so nothing competes with the questions.
  const timed = ['/spatial', '/linguistic', '/musical'].includes(pathname) || pathname.startsWith('/exam/');
  const side = user && !timed;

  return <div className={side ? 'app with-side' : 'app'}>
    <a className="skip" href="#content">Skip to content</a>
    {side && <header className="sidebar">
      <Brand to="/dashboard" />
      <nav aria-label="Main navigation">
        {sections.map(({ to, label, Icon, paths }) => <Link key={to} to={to} aria-current={paths.includes(pathname) ? 'page' : undefined}>
          <Icon size={20} aria-hidden="true" />{label}
        </Link>)}
      </nav>
      <div className="account">
        <span>{user.username}<small>{user.id === 'demo' ? 'Guest, not saved' : 'Student'}</small></span>
        <button className="icon-btn" onClick={onLogout} aria-label="Sign out" title="Sign out"><LogOut size={19} /></button>
      </div>
    </header>}
    {user && timed && <header className="focus-bar"><Brand to="/dashboard" /></header>}
    <main id="content" tabIndex={-1}>{children}</main>
  </div>;
}

export function SiteFooter() {
  return <footer className="site-footer"><span>MIA, Multi Intelligence Assessment</span><span>Lessons based on the Tamil Nadu State Board Class 6 science textbooks</span></footer>;
}

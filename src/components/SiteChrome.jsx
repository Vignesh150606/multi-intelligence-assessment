import { LogOut, ArrowUpRight } from 'lucide-react';
import { cloudflareDemo } from '../utils/api';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export function SiteHeader({ user, onLogout }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  const assessment = ['/spatial', '/linguistic', '/musical'].includes(pathname) || pathname.startsWith('/exam/');
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-brand" to={user ? '/dashboard' : '/'} data-assessment-navigation aria-label="Multi Intelligence home">
          <img src="/favicon.svg" width="40" height="40" alt="" />Multi Intelligence
        </Link>
        {user ? <>
          <nav className="site-nav" aria-label="Main navigation">
            <Link data-assessment-navigation to="/dashboard" aria-current={pathname === '/dashboard' || assessment ? 'page' : undefined}>Assessments</Link>
            <Link data-assessment-navigation to="/results" aria-current={pathname === '/results' ? 'page' : undefined}>My progress</Link>
            <Link data-assessment-navigation to="/topic-select" aria-current={pathname.includes('learn') || pathname === '/topic-select' ? 'page' : undefined}>Study & test</Link>
          </nav>
          <div className="site-account">
            <span className="account-avatar" aria-hidden="true">{user.username?.trim().charAt(0).toUpperCase() || 'S'}</span>
            <span className="account-name">{user.username}</span>
            <button className="sign-out" data-assessment-navigation onClick={onLogout} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
          </div>
        </> : <nav className="guest-nav" aria-label="Main navigation">
          <a href="#activities">Assessments</a>
          <a href="#guide">How it works</a>
          <button className="btn" type="submit" form="launch">{cloudflareDemo ? 'Start demo' : 'Sign in'} <ArrowUpRight size={17}/></button>
        </nav>}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return <footer className="site-footer"><span>Multi Intelligence</span><span>Class 6 · Science</span></footer>;
}

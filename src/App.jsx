import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DemoStart from './components/DemoStart';
import Dashboard from './components/Dashboard';
import SpatialAssessment from './components/SpatialAssessment';
import LinguisticAssessment from './components/LinguisticAssessment';
import MusicalAssessment from './components/MusicalAssessment';
import Results from './components/Results';
import TopicSelect from './components/TopicSelect';
import TextbookLearn from './components/TextbookLearn';
import Examination from './components/Examination';
import ExamResults from './components/ExamResults';
import { Frame } from './components/SiteChrome';
import { cloudflareDemo } from './utils/api';
import { Study, Comparison, History, Practice } from './components/Learning';

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('phase1User') || 'null'); }
    catch { return null; }
  });
  const login = student => {
    sessionStorage.clear();
    sessionStorage.setItem('phase1User', JSON.stringify(student));
    setUser(student);
  };
  const logout = async () => {
    if (cloudflareDemo) {
      const response = await fetch('/api/demo/session', { method: 'DELETE' }).catch(() => null);
      if (!response?.ok) {
        alert('Could not end the demo session. Try again.');
        return;
      }
    }
    sessionStorage.clear();
    setUser(null);
  };
  const guard = element => user ? element : <Navigate to="/" replace />;

  return (
    <Router>
      <Frame user={user} onLogout={logout}>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <DemoStart onLogin={login} />} />
          <Route path="/dashboard" element={guard(<Dashboard user={user} />)} />
          <Route path="/spatial" element={guard(<SpatialAssessment user={user} />)} />
          <Route path="/linguistic" element={guard(<LinguisticAssessment user={user} />)} />
          <Route path="/musical" element={guard(<MusicalAssessment user={user} />)} />
          <Route path="/results" element={guard(<Results user={user} />)} />
          <Route path="/topic-select" element={guard(<TopicSelect user={user} />)} />
          <Route path="/textbook-learn" element={guard(<TextbookLearn />)} />
          <Route path="/exam/baseline" element={guard(<Examination />)} />
          <Route path="/exam-results/baseline" element={guard(<ExamResults />)} />
          {cloudflareDemo && <>
            <Route path="/learning" element={guard(<Study />)}/>
            <Route path="/history" element={guard(<History />)}/>
            <Route path="/practice" element={guard(<Practice />)}/>
            <Route path="/exam/final" element={guard(<Examination key="final" phase="final" />)}/>
            <Route path="/exam-results/final" element={guard(<ExamResults phase="final" />)}/>
            <Route path="/compare" element={guard(<Comparison />)}/>
          </>}
          <Route path="*" element={<Navigate to={user ? '/dashboard' : '/'} replace />} />
        </Routes>
      </Frame>
    </Router>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { assessmentApi, cloudflareDemo } from '../utils/api';
import { activities } from './studyIdeas';
import { HistoryRows } from './Learning';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [scores, setScores] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const load = path => fetch(assessmentApi + path, { signal: controller.signal, cache: 'no-store' }).then(res => {
      if (!res.ok) throw new Error('Could not load your progress');
      return res.json();
    });
    load(`/api/assessments/${user.id}`)
      .then(rows => setScores(Object.fromEntries(rows.filter(row => row.is_completed).map(row => [row.type, row.score]))))
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    if (cloudflareDemo) load('/api/history').then(setLessons).catch(() => {});
    return () => controller.abort();
  }, [user.id]);

  if (error) return <div className="page"><h1>Your progress did not load</h1><p>Check your connection, then try again.</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>;
  if (!scores) return <div className="page"><div className="skeleton" role="status" aria-label="Loading your progress"><i /><i /><i /><i /></div></div>;

  const guest = cloudflareDemo && user.id === 'demo';
  const pending = activities.filter(({ name }) => scores[name] == null);
  const next = pending[0];
  const canStudy = guest || !next;

  return <div className="page">
    <div className="page-head"><div>
      <h1>{guest ? 'Welcome' : `Welcome, ${user.username}`}</h1>
      <p>{guest ? 'You are exploring as a guest. Create an account from the home page to keep your results.' : `${3 - pending.length} of 3 assessments complete.`}</p>
    </div></div>

    <section className="next" aria-labelledby="next-step">
      <div>
        <h2 id="next-step">{next ? `Next: ${next.name} assessment` : lessons.length ? 'Next: choose another lesson' : 'Next: choose your first lesson'}</h2>
        <p>{next ? `${next.detail}, ${next.minutes} minutes. The timer starts only after you read the instructions.` : 'Pick a science topic. Read it, then take Test A.'}</p>
      </div>
      <button className="btn" onClick={() => navigate(next ? '/' + next.name.toLowerCase() : '/topic-select')}>{next ? 'View instructions' : 'Choose a topic'}</button>
    </section>

    <section className="block" aria-labelledby="assessments">
      <h2 id="assessments">Assessments</h2>
      <div className="panel rows">{activities.map(({ name, Icon, measures, detail, minutes }) => {
        const done = scores[name] != null;
        return <button className="row task-row" key={name} data-kind={name} onClick={() => navigate(done && name !== 'Spatial' ? '/results' : '/' + name.toLowerCase())}>
          <Icon size={22} aria-hidden="true" />
          <span><strong>{name}</strong><small>{measures}</small></span>
          <small className="when">{detail}<br />{minutes} minutes</small>
          <span className={done ? 'status done num' : 'status'}>{done ? `Scored ${scores[name]}%` : 'Not taken'}</span>
          <ChevronRight className="go" size={20} aria-hidden="true" />
        </button>;
      })}</div>
    </section>

    <section className="block" aria-labelledby="lessons">
      <h2 id="lessons">{lessons.length ? 'Recent lessons' : 'Science lessons'}</h2>
      {lessons.length > 0 ? <>
        <HistoryRows rows={lessons.slice(0, 3)} />
        <p style={{ marginTop: '1rem' }}><button className="btn secondary-btn" onClick={() => navigate('/topic-select')}>Choose another topic</button></p>
      </> : <div className="panel empty">
        <h3>{canStudy ? 'No lessons yet' : 'Lessons open after the three assessments'}</h3>
        <p>Each lesson has a reading, two tests and a study activity, in English or Tamil.</p>
        <button className="btn secondary-btn" disabled={!canStudy} onClick={() => navigate('/topic-select')}>Browse chapters</button>
      </div>}
    </section>
  </div>;
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { spatialSets } from './spatialSets';
import { activities } from './studyIdeas';
import { assessmentApi } from '../utils/api';

export default function Results({ user }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${assessmentApi}/api/assessments/${user.id}`, { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error('Your scores did not load. Check your connection, then try again.');
        return res.json();
      })
      .then(data => setRows(data.filter(row => row.is_completed)))
      .catch(err => setError(err.message));
  }, [user.id]);

  if (error) return <div className="page"><p className="notice bad" role="alert">{error}</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>;
  if (!rows) return <div className="page"><div className="skeleton" role="status" aria-label="Loading your scores"><i /><i /><i /></div></div>;

  const score = name => rows.find(row => row.type === name)?.score;
  const ranked = activities.filter(a => score(a.name) != null).sort((a, b) => score(b.name) - score(a.name));
  const ready = ranked.length === activities.length;
  const leaders = ranked.filter(a => score(a.name) === score(ranked[0].name));
  const sets = rows.find(row => row.type === 'Spatial')?.sets;
  const missing = activities.find(a => score(a.name) == null);

  function next() {
    if (!ready) return navigate('/' + missing.name.toLowerCase());
    sessionStorage.setItem('dominantIntelligence', ranked[0].name);
    navigate('/topic-select', { state: { dominantIntel: ranked[0].name } });
  }

  return <div className="page">
    <div className="page-head">
      <div>
        <h1>My progress</h1>
        <p>{ready
          ? `Your highest score is in ${leaders.map(a => a.name).join(' and ')}, so we suggest ${leaders[0].mode} first. These scores describe the tasks you completed, not everything you can do.`
          : `${ranked.length} of 3 assessments complete. Finish all three to compare your scores.`}</p>
      </div>
      <button className="btn" onClick={next}>{ready ? 'Choose a topic' : `Take the ${missing.name} assessment`}</button>
    </div>

    <section className="panel rows bars" aria-label="Assessment scores">
      {activities.map(({ name, Icon }) => {
        const value = score(name);
        return <div className="row bar-row" key={name} data-kind={name}>
          <Icon size={22} aria-hidden="true" /><strong>{name}</strong>
          <span className="track" aria-hidden="true">{value != null && <i style={{ width: value + '%' }} />}</span>
          <span className={value == null ? 'value none' : 'value'}>{value == null ? 'Not taken' : value + '%'}</span>
        </div>;
      })}
    </section>

    <div className="block two">
      <section className="panel pad">
        <h2>Ways to study</h2>
        <dl className="stack" style={{ marginTop: '1rem' }}>{activities.map(a => <div key={a.name}><dt><strong>{a.tip}</strong></dt><dd>{a.practice}</dd></div>)}</dl>
      </section>
      <section className="panel pad">
        <h2>Spatial sets</h2>
        <p style={{ marginTop: '.4rem' }}>Your Spatial score is the average of the sets you complete.</p>
        <ul className="plain" style={{ margin: '.75rem 0 1rem' }}>{spatialSets.map(s => <li key={s.id}>{s.title}<span className={sets?.[s.id] == null ? 'value none' : 'value'}>{sets?.[s.id] == null ? 'Not taken' : sets[s.id] + '%'}</span></li>)}</ul>
        <button className="btn secondary-btn" onClick={() => navigate('/spatial')}>Choose a spatial set</button>
      </section>
    </div>
  </div>;
}

import { ArrowRight } from 'lucide-react';
import { spatialSets } from './spatialSets';
import { activities } from './studyIdeas';
import { assessmentApi } from '../utils/api';
// src/components/Results.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Results({ user }) {
  const [setScores, setSetScores] = useState(null);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();
  const [data, setData] = useState({ Spatial: 0, Linguistic: 0, Musical: 0 });
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${assessmentApi}/api/assessments/${user.id}`, { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error('Could not load your intelligence profile.');
        return res.json();
      })
      .then(rows => {
        const scores = { Spatial: 0, Linguistic: 0, Musical: 0 };
        if (Array.isArray(rows)) {
          rows.forEach(r => {
            if (scores[r.type] !== undefined) scores[r.type] = r.score;
          });
        }
        setSetScores(rows.find(r => r.type === 'Spatial')?.sets);
        setData(scores);
        setCompleted(Array.isArray(rows) ? rows.filter(r => r.is_completed).map(r => r.type) : []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [user.id]);

  if (loading) return <div className="page"><h2 className="glow-text">Loading Analysis...</h2></div>;
  if (error) return <div className="page"><p role="alert">{error}</p><button className="btn" onClick={() => navigate('/dashboard')}>Back to dashboard</button></div>;
  const ranked = activities.filter(a => completed.includes(a.name)).sort((a,b) => data[b.name] - data[a.name]);
  const ready = ranked.length === activities.length;
  const current = activities.find(a => a.name === selected) || ranked[0] || activities[0];
  const leaders = ranked.filter(a => data[a.name] === data[ranked[0].name]);
  function next() {
    if (!ready) return navigate('/dashboard');
    const dominantIntel = ranked[0].name;
    sessionStorage.setItem('dominantIntelligence', dominantIntel);
    navigate('/topic-select', { state: { dominantIntel } });
  }
  return <div className="wrap hub" id="page-results">
    <h1>My progress</h1>
    <p>{ranked.length} of 3 assessments complete. {ready
      ? 'Highest score in ' + leaders.map(a => a.name).join(' and ') + '.'
      : 'Complete all three to compare your scores.'}</p>
    <div className="scores">
      <section><h2>Assessment scores</h2>
        {activities.map(activity => {
          const {name, Icon} = activity;
          const done = completed.includes(name);
          return <button key={name} className={name} aria-pressed={current.name === name} onClick={() => setSelected(name)}>
            <Icon size={22}/>{name}<span>{done ? data[name] + '%' : 'Not taken'}</span>
            <progress aria-label={name} max="100" value={done ? data[name] : 0}/>
          </button>;
        })}
      </section>
      <section aria-live="polite" className={current.name}>
        <img className="intro-art" src={`/${current.name.toLowerCase()}.webp`} width="100" height="100" alt="" />
        <h2>{current.tip}</h2><p>{current.practice}</p>
        <small>Select another assessment to try a different study idea.</small>
      </section>
    </div>
    {setScores && <section className="set-summary">
      <h2>Spatial sets</h2>
      <p>Your score is the average of the completed sets.</p>
      {spatialSets.map(s => <p key={s.id}>{s.title}<b>{setScores[s.id] == null ? 'Not taken' : setScores[s.id] + '%'}</b></p>)}
      <button className="btn secondary-btn" onClick={() => navigate('/spatial')}>Choose a spatial set</button>
    </section>}
    <button className="btn" onClick={next}>{ready ? 'Choose a topic' : 'Continue assessments'} <ArrowRight size={18}/></button>
  </div>;
}

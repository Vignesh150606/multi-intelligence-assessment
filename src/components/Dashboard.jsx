import Activities from './Activities';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { assessmentApi, cloudflareDemo } from '../utils/api';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [completed, setCompleted] = useState({
    Spatial: null,
    Linguistic: null,
    Musical: null
  });
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);
  useEffect(() => {
    fetch(`${assessmentApi}/api/assessments/${user.id}`, { cache: 'no-store' })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        const comp = { Spatial: null, Linguistic: null, Musical: null };
        if (Array.isArray(data)) {
            data.forEach(assessment => {
                if (assessment.is_completed && comp[assessment.type] !== undefined) comp[assessment.type] = assessment.score;
            });
        }
        setCompleted(comp);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [user.id]);


  if (error) return <div className="page"><p role="alert">Couldn’t load your progress.</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>;
  if (loading) return <div className="page"><p role="status">Preparing your dashboard…</p></div>;
  const completedCount = Object.values(completed).filter(score => score !== null).length;
  return <div className="wrap hub" id="page-dashboard">
    <section className="overview">
      <div>
        <h1>{cloudflareDemo ? 'Your study space' : `Welcome, ${user.username}`}</h1>
        <p>{completedCount === 3 ? 'You’ve completed all three assessments. Review your results or start a lesson.' : 'Choose an assessment to see its instructions before you start.'}</p>
      </div>
      <button className="progress-link" onClick={() => navigate('/results')}>
        <span>{completedCount} of 3 complete <ArrowRight size={18}/></span>
        <progress max="3" value={completedCount}/>
        View my progress
      </button>
    </section>
    <h2>Your assessments</h2>
    <Activities scores={completed}/>
    <section className="study-link">
      <BookOpen size={32}/>
      <div><h3>Class 6 science</h3>
        <p>{cloudflareDemo ? 'Explore all three terms in English or Tamil.' : completedCount === 3 ? 'Choose a chapter to study before Test A.' : 'Complete all three assessments to unlock the textbook and Test A.'}</p>
      </div>
      {(cloudflareDemo || completedCount === 3) && <button className="btn" onClick={() => navigate('/topic-select')}>Study & test <ArrowRight size={17}/></button>}
    </section>
  </div>;
}

import { ChevronLeft, Headphones } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AssessmentRules from './AssessmentRules';

const about = {
  Spatial: 'Watch each video, then answer the questions about what you saw.',
  Linguistic: 'Choose words that match in meaning and work out how pairs of words are connected.',
  Musical: 'Listen to melodies and rhythms in three short sections and answer after each clip.',
};

export default function AssessmentIntro({ type, minutes, questions, onStart, spatialSet, onBack }) {
  const navigate = useNavigate();
  return <div className="page narrow">
    <button className="btn back-btn" data-assessment-navigation onClick={onBack || (() => navigate('/dashboard'))}><ChevronLeft size={18} /> {onBack ? 'Spatial sets' : 'Home'}</button>
    <h1 style={{ marginTop: '.75rem' }}>{spatialSet?.title || `${type} assessment`}</h1>
    <p style={{ marginTop: '.5rem' }}>{spatialSet?.description || about[type]}</p>
    <dl className="facts">
      <div><dt>Questions</dt><dd>{questions}</dd></div>
      <div><dt>Time</dt><dd>{minutes} minutes</dd></div>
    </dl>
    <section className="panel pad">
      <h2>Before you start</h2>
      {type === 'Musical' && <p className="notice" style={{ marginTop: '1rem' }}><Headphones size={18} aria-hidden="true" /> Use headphones at a comfortable volume.</p>}
      <AssessmentRules />
      <button className="btn" onClick={onStart}>Start assessment</button>
    </section>
  </div>;
}

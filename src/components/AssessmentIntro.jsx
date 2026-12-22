import { ArrowRight, BookOpen, ChevronLeft, Clock3, Headphones, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AssessmentRules from './AssessmentRules';

export default function AssessmentIntro({ type, minutes, questions, onStart, spatialSet, onBack }) {
  const navigate = useNavigate();
  const description = type === 'Spatial' ? 'Watch the concept videos, then answer the questions using your visual understanding.' : type === 'Musical' ? 'Listen closely to the melodies and rhythms across three short audio sections.' : 'Choose words that match in meaning and work out how pairs of words are connected.';
  return <div className="page assessment-intro">
    <button className="btn back-btn" data-assessment-navigation onClick={onBack || (() => navigate('/dashboard'))}><ChevronLeft size={15} /> {onBack ? 'All spatial sets' : 'Dashboard'}</button>
    <section className={`assessment-welcome ${type}`}>
      <div className="assessment-intro-heading"><img className="intro-art" src={`/${type.toLowerCase()}.webp`} width="100" height="100" alt="" /><h1>{spatialSet?.title || type + ' assessment'}</h1><p>{spatialSet?.description || description}</p></div>
      <div className="assessment-facts"><span><Clock3 size={17} strokeWidth={1.4} /><strong>{minutes} minutes</strong><small>Time to complete</small></span><span><BookOpen size={17} strokeWidth={1.4} /><strong>{questions} questions</strong><small>Work independently</small></span></div>
    </section>
    <section className="card assessment-guidelines"><div className="assessment-guidelines-title"><ShieldCheck size={21} strokeWidth={1.3} /><h2>Before you begin</h2></div>
      {type === 'Musical' && <p className="audio-tip"><Headphones size={17} /> Use headphones and a comfortable listening volume.</p>}
      <AssessmentRules />
      <div className="assessment-start"><p>The timer starts when you begin.</p><button className="btn primary-btn" onClick={onStart}>I understand. Start assessment <ArrowRight size={16} /></button></div>
    </section>
  </div>;
}

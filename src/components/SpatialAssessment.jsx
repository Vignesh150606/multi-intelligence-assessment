import { ChevronLeft, ChevronRight } from 'lucide-react';
import { assessmentApi, cloudflareDemo } from '../utils/api';
import AssessmentIntro from './AssessmentIntro';
import TestBar from './TestBar';
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAssessmentProtocol from '../hooks/useAssessmentProtocol';
import AssessmentProtocolNotice from './AssessmentProtocolNotice';
import { spatialSets } from './spatialSets';
import PictureChoice from './PictureChoice';

function shuffleArray(array) {
  const items = [...array];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export default function SpatialAssessment({ user }) {
  const navigate = useNavigate();

  const [chosen, setChosen] = useState(null);
  const [scores, setScores] = useState({});
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch(`${assessmentApi}/api/assessments/${user.id}`, {cache: 'no-store'})
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(rows => setScores(rows.find(r => r.type === 'Spatial')?.sets || {}))
      .catch(() => setError(true));
  }, [user.id]);
  if (chosen) return <SpatialTest user={user} set={chosen} back={() => setChosen(null)} />;
  return <div className="page narrow">
    <button className="btn back-btn" onClick={() => navigate('/dashboard')}><ChevronLeft size={18} /> Home</button>
    <h1 style={{ marginTop: '.75rem' }}>Choose a spatial set</h1>
    <p style={{ margin: '.5rem 0 1.5rem' }}>Each set has 5 videos and 15 questions. Complete one set to get a Spatial score, or try all three.</p>
    {error && <p className="notice bad" role="alert" style={{ marginBottom: '1rem' }}>Your earlier scores did not load. Reload the page before starting a new set.</p>}
    <div className="panel rows">
      {spatialSets.map(item => <button className="row set-row" key={item.id} data-set={item.id} onClick={() => { setChosen(item); window.scrollTo(0, 0); }}>
        <img src={`/set-${item.id}.jpg`} alt="" />
        <span><strong>{item.title}</strong>{item.description}<small style={{ display: 'block' }}>{item.minutes} minutes</small></span>
        <span className={scores[item.id] == null ? 'status' : 'status done num'}>{scores[item.id] == null ? 'View instructions' : `Scored ${scores[item.id]}%. Retake`}</span>
        <ChevronRight className="go" size={20} aria-hidden="true" />
      </button>)}
    </div>
    <p className="muted" style={{ marginTop: '1rem' }}>Your Spatial score is the average of the sets you complete. Retaking a set replaces only that set’s score.</p>
  </div>;
}

function SpatialTest({ user, set, back }) {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Test Started state (first display instructions before starting)
  const [testStarted, setTestStarted] = useState(false);

  const [data] = useState(() => set.blocks.map(block => ({
    ...block,
    questions: shuffleArray(block.questions).map(q => ({
      ...q,
      options: shuffleArray(q.options.map((opt, i) => ({ text: opt, originalIndex: i })))
    }))
  })));


  const totalQuestions = data.reduce((acc, b) => acc + b.questions.length, 0);
  const answeredCount = Object.keys(answers).length;

  const handleSelect = (qIndexStr, valueIndex) => {
    setAnswers({ ...answers, [qIndexStr]: valueIndex });
  };

  const submissionLock = useRef(false);
  const calculateAndSubmit = async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setIsSubmitting(true);
    const choices = {};
    data.forEach((block, i) => block.questions.forEach((q, j) => {
      const value = answers[`${i}_${j}`];
      if (value !== undefined) choices[q.id] = value;
    }));
    try {
      const res = await fetch(`${assessmentApi}/api/spatial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, setId: set.id, answers: choices })
      });
      if (!res.ok) throw new Error('Could not save the spatial set');
      navigate('/results');
    } catch (err) {
      console.error(err);
      alert('Your answers were not saved. Check your connection and submit again.');
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  const protocol = useAssessmentProtocol({ active: testStarted && !isSubmitting, onForceSubmit: calculateAndSubmit, durationSeconds: set.minutes * 60 });

  // STEP 1: PRE-TEST INSTRUCTIONS SCREEN
  if (!testStarted) {
    return <AssessmentIntro type="Spatial" spatialSet={set} onBack={back} minutes={set.minutes} questions={totalQuestions} onStart={() => setTestStarted(true)} />;
  }

  return <div style={{ userSelect: 'none' }}>
    <div inert={Boolean(protocol.warning || protocol.endReason)}>
      <TestBar title={set.title} timeLeft={protocol.timeLeft} warnings={protocol.warningCount} answered={answeredCount} total={totalQuestions} />
      <div className="page narrow">
        <div className="paper spatial-paper">{data.map((block, bIdx) => <section key={bIdx} className="video-container">
          <h2>{bIdx + 1}. {block.title}</h2>{block.prompt && <p>{block.prompt}</p>}
          <video controls playsInline onPlay={event => {
            for (const player of event.currentTarget.closest('.spatial-paper').querySelectorAll('video')) {
              if (player !== event.currentTarget) player.pause();
            }
          }} preload="metadata" aria-label={block.title} src={cloudflareDemo && block.video === '/video3.mp4' ? '/video3-cloudflare.mp4' : block.video} />
          {block.questions.map((q, qIdx) => {
            const key = `${bIdx}_${qIdx}`;
            return <div key={qIdx} className="question-card" role="radiogroup" aria-labelledby={`prompt-${key}`}>
              <div className="weight-badge">{q.weight} {q.weight === 1 ? 'point' : 'points'}</div>
              <p id={`prompt-${key}`} className="question-text">{q.text}</p>
              <div className={block.kind ? 'options-container diagrams' : 'options-container'}>{q.options.map((opt, oIdx) => <label key={oIdx} className="option-label">
                <input type="radio" className="option-input" name={`q_${key}`} checked={answers[key] === opt.originalIndex} onChange={() => handleSelect(key, opt.originalIndex)} />
                {block.kind ? <PictureChoice kind={block.kind} option={opt.text} /> : opt.text}
              </label>)}</div>
            </div>;
          })}
        </section>)}</div>
        <div className="submit-row">
          <span role="status">{answeredCount < totalQuestions ? `${totalQuestions - answeredCount} questions left.` : 'All questions answered.'}</span>
          <button className="btn" onClick={calculateAndSubmit} disabled={isSubmitting || answeredCount < totalQuestions}>{isSubmitting ? 'Submitting…' : 'Submit assessment'}</button>
        </div>
      </div>
    </div>
    <AssessmentProtocolNotice protocol={protocol} submitting={isSubmitting} />
  </div>;
}

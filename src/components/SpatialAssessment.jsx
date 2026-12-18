import { assessmentApi } from '../utils/api';
import AssessmentIntro from './AssessmentIntro';
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAssessmentProtocol from '../hooks/useAssessmentProtocol';
import AssessmentProtocolNotice from './AssessmentProtocolNotice';
import { spatialData } from './spatialData';

const maxSpatialScore = spatialData.reduce((acc, v) => acc + v.questions.reduce((sum, q) => sum + q.weight, 0), 0);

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

  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Test Started state (first display instructions before starting)
  const [testStarted, setTestStarted] = useState(false);

  const [data] = useState(() => spatialData.map(block => ({
      ...block,
      questions: shuffleArray(block.questions).map(q => ({
        ...q,
        options: shuffleArray(q.options.map((opt, i) => ({ text: opt, originalIndex: i })))
      }))
    })));

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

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
    let score = 0;
    const answersToPost = [];

    data.forEach((block, bIdx) => {
      block.questions.forEach((q, qIdx) => {
        const key = `${bIdx}_${qIdx}`;
        if (answers[key] !== undefined) {
          const isCorrect = answers[key] === q.answer;
          if (isCorrect) score += q.weight;
          answersToPost.push({
            questionId: `spatial_${q.id}`,
            selectedOption: answers[key],
            isCorrect
          });
        }
      });
    });

    const normalizedScore = Math.round((score / maxSpatialScore) * 100);

    try {
      const res = await fetch(`${assessmentApi}/api/assessments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'Spatial', score: normalizedScore })
      });
      if (!res.ok) throw new Error("Could not save your assessment");
      const assessmentData = await res.json();

      for (const ans of answersToPost) {
        await fetch(`${assessmentApi}/api/answers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ assessmentId: assessmentData.id, ...ans })
        });
      }

      navigate('/results');
    } catch (err) {
      console.error(err);
      alert('Failed to save assessment');
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  const protocol = useAssessmentProtocol({ active: testStarted && !isSubmitting, onForceSubmit: calculateAndSubmit, durationSeconds: 2700 });
  const { timeLeft, warningCount: tabWarnings } = protocol;

  // STEP 1: PRE-TEST INSTRUCTIONS SCREEN
  if (!testStarted) {
    return <AssessmentIntro type="Spatial" minutes={45} questions={totalQuestions} onStart={() => setTestStarted(true)} />;
  }

  // STEP 2: ACTIVE TEST ASSESSMENT SCREEN
  return (
    <div className="page" style={{ paddingTop: '1.5rem', userSelect: 'none' }}>

      <div inert={Boolean(protocol.warning || protocol.endReason)} style={{ display: 'contents' }}>
      {/* Proctored Header & Timer Bar */}
      <div style={{
        width: '100%', maxWidth: '800px', margin: '0 auto 1.5rem auto',
        background: '#edf2ff',
        border: '1px solid #c6d2ea', borderRadius: '10px', padding: '1rem 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: 'none'
      }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: '#425fbe', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>
             PROCTORED ASSESSMENT MODE
          </span>
          <h2 style={{ fontSize: '1.3rem', color: '#152449', margin: '2px 0 0 0', fontWeight: '800' }}>
            Spatial Intelligence Test
          </h2>
        </div>

        {/* Timer Display */}
        <div style={{
          background: timeLeft < 120 ? 'rgba(155,81,75,0.2)' : 'rgba(96,123,107,0.15)',
          border: `1px solid ${timeLeft < 120 ? '#9b514b' : '#425fbe'}`,
          borderRadius: '12px', padding: '8px 16px', textAlign: 'center'
        }}>
          <div style={{ fontSize: '0.75rem', color: timeLeft < 120 ? '#9b514b' : '#53627e', fontWeight: 'bold' }}>TIME REMAINING</div>
          <div style={{ fontSize: '1.4rem', fontWeight: '900', color: timeLeft < 120 ? '#9b514b' : '#425fbe', fontFamily: 'monospace' }}>
             {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      {/* Proctoring Rules Alert */}
      <div style={{
        width: '100%', maxWidth: '800px', margin: '0 auto 1.5rem auto',
        background: 'rgba(155,81,75,0.1)', border: '1px solid rgba(155,81,75,0.4)',
        borderRadius: '12px', padding: '10px 16px', fontSize: '0.88rem', color: '#b17f70',
        display: 'flex', alignItems: 'center', gap: '10px'
      }}>
        <span></span>
        <div>
          <strong>Strict Test Rules:</strong> Do not switch tabs, copy text, or use external AI assistance. Tab or window departures are logged ({tabWarnings}/3 warnings).
        </div>
      </div>

      {/* Assessment Question Cards */}
      <div className="card spatial-paper" style={{ maxWidth: '800px' }}>
        {data.map((block, bIdx) => (
          <div key={bIdx} className="video-container">
            <h2>{bIdx + 1}. {block.title}</h2><p>{block.prompt}</p>
            <video controls playsInline onPlay={event => {
              for (const player of event.currentTarget.closest('.spatial-paper').querySelectorAll('video')) {
                if (player !== event.currentTarget) player.pause();
              }
            }} preload="metadata" aria-label={block.title} className="styled-player" src={block.video} />
            {block.questions.map((q, qIdx) => {
              const globalKey = `${bIdx}_${qIdx}`;
              return (
                <div key={qIdx} className="question-card">
                  <div className="weight-badge">{q.weight} {q.weight === 1 ? 'point' : 'points'}</div>
                  <div id={`prompt-${globalKey}`} className="question-text">{q.text}</div>
                  <div className="options-container" role="radiogroup" aria-labelledby={`prompt-${globalKey}`}>
                    {q.options.map((opt, oIdx) => (
                      <label key={oIdx} className={`option-label ${answers[globalKey] === opt.originalIndex ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          className="option-input"
                          name={`q_${globalKey}`}
                          onChange={() => handleSelect(globalKey, opt.originalIndex)}
                          checked={answers[globalKey] === opt.originalIndex}
                        />
                        <span className="custom-radio" aria-hidden="true" />
                        <span className="option-text">{opt.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Submit Action */}
      <div style={{ marginTop: '2rem', width: '100%', display: 'flex', justifyContent: 'center' }}>
        <button
          className="btn primary-btn"
          onClick={() => {
            if (answeredCount < totalQuestions) {
              alert(`Please answer all questions before submitting. (${answeredCount}/${totalQuestions} answered)`);
              return;
            }
            calculateAndSubmit();
          }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting Assessment...' : 'Submit Final Assessment'}
        </button>
      </div>

      </div>
      <AssessmentProtocolNotice protocol={protocol} submitting={isSubmitting} />

    </div>
  );
}

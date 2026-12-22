import { assessmentApi } from '../utils/api';
import AssessmentIntro from './AssessmentIntro';
import TestBar from './TestBar';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAssessmentProtocol from '../hooks/useAssessmentProtocol';
import AssessmentProtocolNotice from './AssessmentProtocolNotice';

const linguisticDataRaw = [
    { text: "Which word is closest in meaning to “Enormous”?", weight: 1, options: ["Heavy", "Huge", "Wide", "Tall"], answer: 1 },
    { text: "Which word is closest in meaning to “Silent”?", weight: 1, options: ["Quiet", "Loud", "Slow", "Scared"], answer: 0 },
    { text: "Which word is closest in meaning to “Fragile”?", weight: 2, options: ["Strong", "New", "Breakable", "Sharp"], answer: 2 },
    { text: "Which word is closest in meaning to “Cautious”?", weight: 2, options: ["Brave", "Careful", "Fast", "Angry"], answer: 1 },
    { text: "Which word is the opposite of “Ancient”?", weight: 1, options: ["Old", "Modern", "Big", "Early"], answer: 1 },
    { text: "Which word is the opposite of “Generous”?", weight: 2, options: ["Kind", "Greedy", "Rich", "Poor"], answer: 1 },
    { text: "Which word is the opposite of “Permanent”?", weight: 2, options: ["Forever", "Temporary", "Solid", "Long"], answer: 1 },
    { text: "Which word is the opposite of “Optional”?", weight: 3, options: ["Required", "Chosen", "Free", "Easy"], answer: 0 },
    { text: "Artist is to brush as writer is to which word?", weight: 1, options: ["Paper", "Pen", "Book", "Story"], answer: 1 },
    { text: "Chef is to knife as farmer is to which word?", weight: 2, options: ["Soil", "Crop", "Tractor", "Rain"], answer: 2 },
    { text: "Doctor is to stethoscope as astronomer is to which word?", weight: 2, options: ["Star", "Telescope", "Space", "Night"], answer: 1 },
    { text: "Carpenter is to saw as tailor is to which word?", weight: 2, options: ["Cloth", "Needle", "Suit", "Thread"], answer: 1 },
    { text: "Photographer is to camera as musician is to which word?", weight: 2, options: ["Song", "Instrument", "Stage", "Notes"], answer: 1 },
    { text: "Teacher is to chalkboard as pilot is to which word?", weight: 3, options: ["Plane", "Controls", "Sky", "Map"], answer: 0 },
    { text: "Hunger is to eat as thirst is to which word?", weight: 1, options: ["Water", "Drink", "Juice", "Throat"], answer: 1 },
    { text: "Rain is to mud as snow is to which word?", weight: 2, options: ["Cold", "Slush", "Winter", "White"], answer: 1 },
    { text: "Sun is to burn as ice is to which word?", weight: 2, options: ["Cold", "Freeze", "Water", "Melt"], answer: 3 },
    { text: "Joke is to laughter as sadness is to which word?", weight: 1, options: ["Happy", "Tears", "Face", "Sleep"], answer: 1 },
    { text: "Study is to grades as practice is to which word?", weight: 2, options: ["Game", "Skill", "Play", "Coach"], answer: 1 },
    { text: "Switch is to light as key is to which word?", weight: 2, options: ["Lock", "Unlock", "Metal", "Door"], answer: 0 },
    { text: "Which sentence uses 'Object' as a verb?", weight: 3, options: ["Mysterious object flew", "Must object to lawyer", "Main object of experiment", "Direct objects follow"], answer: 1 },
    { text: "'The river overflowed its bank' What does 'Bank' mean here?", weight: 3, options: ["Keep money", "Rising ground bordering water", "Row of similar objects", "Tilt aircraft"], answer: 1 },
    { text: "Which 'Critical' means essential?", weight: 3, options: ["Critical report", "Critical that you finish", "Critical condition"], answer: 1 },
    { text: "What does 'Solution' mean in 'test tube'?", weight: 3, options: ["Math answer", "Liquid mixture", "Act of solving"], answer: 1 },
    { text: "In 'weather the storm,' 'weather' means:", weight: 3, options: ["Temperature outside", "Wear away", "Endure difficult situation"], answer: 2 }
];

const maxLinguisticScore = linguisticDataRaw.reduce((acc, q) => acc + q.weight, 0);

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

export default function LinguisticAssessment({ user }) {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-test instructions & proctoring timer state
  const [testStarted, setTestStarted] = useState(false);

  useEffect(() => {
    const shuffledData = shuffleArray(linguisticDataRaw).map(q => ({
      ...q,
      options: shuffleArray(q.options.map((opt, i) => ({ text: opt, originalIndex: i })))
    }));
    setData(shuffledData);
  }, []);


  const totalQuestions = data.length;
  const answeredCount = Object.keys(answers).length;

  const handleSelect = (qIdx, valueIndex) => {
    setAnswers({ ...answers, [qIdx]: valueIndex });
  };

  const submissionLock = useRef(false);
  const calculateAndSubmit = async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setIsSubmitting(true);
    let score = 0;
    const answersToPost = [];

    data.forEach((q, qIdx) => {
      if (answers[qIdx] !== undefined) {
          const isCorrect = answers[qIdx] === q.answer;
          if (isCorrect) score += q.weight;
          answersToPost.push({
            questionId: `linguistic_${qIdx}`,
            selectedOption: answers[qIdx],
            isCorrect
          });
      }
    });

    const normalizedScore = Math.round((score / maxLinguisticScore) * 100);

    try {
        const res = await fetch(`${assessmentApi}/api/assessments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, type: 'Linguistic', score: normalizedScore })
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
        alert('Your answers were not saved. Check your connection and submit again.');
        submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  const protocol = useAssessmentProtocol({ active: testStarted && !isSubmitting, onForceSubmit: calculateAndSubmit, durationSeconds: 1800 });

  // STEP 1: PRE-TEST INSTRUCTIONS SCREEN
  if (!testStarted) {
    return <AssessmentIntro type="Linguistic" minutes={30} questions={25} onStart={() => setTestStarted(true)} />;
  }

  return <div style={{ userSelect: 'none' }}>
    <div inert={Boolean(protocol.warning || protocol.endReason)}>
      <TestBar title="Linguistic assessment" timeLeft={protocol.timeLeft} warnings={protocol.warningCount} answered={answeredCount} total={totalQuestions} />
      <div className="page narrow">
        <div className="paper">{data.map((q, qIdx) => <div key={qIdx} className="question-card" role="radiogroup" aria-labelledby={`prompt-${qIdx}`}>
          <div className="weight-badge">{q.weight} {q.weight === 1 ? 'point' : 'points'}</div>
          <p className="question-text" id={`prompt-${qIdx}`}>{/^\d/.test(q.text) ? '' : `${qIdx + 1}. `}{q.text}</p>
          <div className="options-container">{q.options.map((opt, oIdx) => <label key={oIdx} className="option-label">
            <input type="radio" className="option-input" name={`q_${qIdx}`} checked={answers[qIdx] === opt.originalIndex} onChange={() => handleSelect(qIdx, opt.originalIndex)} />{opt.text}
          </label>)}</div>
        </div>)}</div>
        <div className="submit-row">
          <span role="status">{answeredCount < totalQuestions ? `${totalQuestions - answeredCount} questions left.` : 'All questions answered.'}</span>
          <button className="btn" onClick={calculateAndSubmit} disabled={isSubmitting || answeredCount < totalQuestions}>{isSubmitting ? 'Submitting…' : 'Submit assessment'}</button>
        </div>
      </div>
    </div>
    <AssessmentProtocolNotice protocol={protocol} submitting={isSubmitting} />
  </div>;
}

import { assessmentApi } from '../utils/api';
import AssessmentIntro from './AssessmentIntro';
import TestBar from './TestBar';
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAssessmentProtocol from '../hooks/useAssessmentProtocol';
import AssessmentProtocolNotice from './AssessmentProtocolNotice';

const DELAYED_AUDIO = ["Delay1.mp3", "d10.mp3", "d13.mp3", "d14(2).mp3", "d16.mp3", "d19.mp3", "d3.mp3", "d6.mp3", "d7.mp3", "delay2.mp3"];
const NOT_DELAYED_AUDIO = ["12d.mp3", "d11.mp3", "d14.mp3", "d18.mp3", "d4.mp3", "d8.mp3", "do.mp3"];

const SAME_AUDIO = ["10t questions.mp3.mpeg", "11st questions.mp3.mpeg", "13t questions.mp3.mpeg", "14t questions.mp3.mpeg", "16t questions.mp3.mpeg", "17t questions.mpeg", "1st questions (SAME).mpeg", "3rt questions (SAME).mpeg", "4tht questions.mp3.mpeg", "6tt questions.mp3.mpeg", "7st questions.mp3.mpeg", "9st questions.mp3.mpeg"];
const NOT_SAME_AUDIO = ["12st questions.mp3.mpeg", "15st questions.mp3.mpeg", "2st questions (NOT SAME).mpeg", "5th questions.mp3.mpeg", "8th questions.mp3.mpeg"];

const FIRST_BEEP = ["t11.mp3", "t3.mp3", "t5.mp3", "t7.mp3", "t8.mp3"];
const SECOND_BEEP = ["t10.mp3", "t12.mp3", "t2o.mp3", "t4.mp3", "t6.mp3", "t8(2).mp3", "test4 beat.mp3"];

export default function MusicalAssessment({ user }) {
  const navigate = useNavigate();

  // Pre-test instructions & timer state
  const [testStarted, setTestStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);

  // 0: S1 Intro, 1: S1 Ex1, 2: S1 Ex2, 3: S1 Test
  // 4: S2 Intro, 5: S2 Ex1, 6: S2 Ex2, 7: S2 Test
  // 8: S3 Intro, 9: S3 Ex1, 10: S3 Ex2, 11: S3 Test
  // 12: Final Compute
  const [step, setStep] = useState(0);


  const [exampleAnswer, setExampleAnswer] = useState(null);

  const [sec1Questions, setSec1Questions] = useState([]);
  const [currentQ1, setCurrentQ1] = useState(0);
  const [score1, setScore1] = useState(0);

  const [sec2Questions, setSec2Questions] = useState([]);
  const [currentQ2, setCurrentQ2] = useState(0);
  const [score2, setScore2] = useState(0);

  const [sec3Questions, setSec3Questions] = useState([]);
  const [currentQ3, setCurrentQ3] = useState(0);
  const [score3, setScore3] = useState(0);

  const startSection1 = () => {
    const shuffledDelayed = [...DELAYED_AUDIO].sort(() => 0.5 - Math.random()).slice(0, 4);
    const shuffledNotDelayed = [...NOT_DELAYED_AUDIO].sort(() => 0.5 - Math.random()).slice(0, 4);
    const questions = [...shuffledDelayed.map(f => ({ file: `/musical/delayed/${f}`, hasDelay: true })), ...shuffledNotDelayed.map(f => ({ file: `/musical/not_delayed/${f}`, hasDelay: false }))].sort(() => 0.5 - Math.random());
    setSec1Questions(questions); setStep(3); setCurrentQ1(0); setScore1(0); setExampleAnswer(null);
  };

  const startSection2 = () => {
    const shuffledSame = [...SAME_AUDIO].sort(() => 0.5 - Math.random()).slice(0, 4);
    const shuffledNotSame = [...NOT_SAME_AUDIO].sort(() => 0.5 - Math.random()).slice(0, 3);
    const questions = [...shuffledSame.map(f => ({ file: `/musical/same/${f}`, isSame: true })), ...shuffledNotSame.map(f => ({ file: `/musical/notsame/${f}`, isSame: false }))].sort(() => 0.5 - Math.random());
    setSec2Questions(questions); setStep(7); setCurrentQ2(0); setScore2(0); setExampleAnswer(null);
  };

  const startSection3 = () => {
    const shuffledFirst = [...FIRST_BEEP].sort(() => 0.5 - Math.random()).slice(0, 3);
    const shuffledSecond = [...SECOND_BEEP].sort(() => 0.5 - Math.random()).slice(0, 2);
    const questions = [...shuffledFirst.map(f => ({ file: `/musical/first/${f}`, target: 'First' })), ...shuffledSecond.map(f => ({ file: `/musical/second/${f}`, target: 'Second' }))].sort(() => 0.5 - Math.random());
    setSec3Questions(questions); setStep(11); setCurrentQ3(0); setScore3(0); setExampleAnswer(null);
  };

  // STEP 1: PRE-TEST INSTRUCTIONS SCREEN
  const submitAssessment = async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setIsSubmitting(true);
    try {
      const finalScore = Math.round(((score1 + score2 + score3) / 20) * 100);
      const response = await fetch(`${assessmentApi}/api/assessments`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'Musical', score: finalScore }),
      });
      if (!response.ok) throw new Error('Could not save your assessment');
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      submissionLock.current = false;
      setIsSubmitting(false);
      alert('Your score was not saved. Check your connection and try again.');
    }
  };
  const protocol = useAssessmentProtocol({ active: testStarted && step < 12 && !isSubmitting, onForceSubmit: submitAssessment, durationSeconds: 1800 });

  if (!testStarted) {
    return <AssessmentIntro type="Musical" minutes={30} questions={20} onStart={() => setTestStarted(true)} />;
  }

  const yesNo = [['Yes', 'Yes'], ['No', 'No']];
  const sameDifferent = [['Same', 'Same melody'], ['Different', 'Different melodies']];
  const firstSecond = [['First', 'First clip'], ['Second', 'Second clip']];
  const go = next => { setExampleAnswer(null); setStep(next); };

  // Section introductions, keyed by step.
  const intros = {
    0: ['Section 1 of 3: Delays in a melody', 'You will hear a short melody. Decide whether it contains an unusual pause.', 'Two practice clips come first, then 8 questions.', 1],
    4: ['Section 2 of 3: Same or different', `You scored ${score1} of 8 in Section 1. Next, each clip plays two melodies one after the other. Decide whether they match.`, 'Two practice clips come first, then 7 questions.', 5],
    8: ['Section 3 of 3: Beeps on the beat', `You have ${score1 + score2} of 15 so far. Each clip plays the same music twice with beeps added. Decide which one keeps the beeps on the beat.`, 'Two practice clips come first, then 5 questions.', 9],
  };
  const delayed = 'Does this melody contain an unusual delay?', match = 'Are these two melodies the same or different?', beat = 'Which clip has beeps that match the beat better?';
  // Practice clips give feedback and do not count towards the score.
  const examples = {
    1: [1, delayed, '/musical/not_delayed/d18.mp3', yesNo, 'No', 'This melody has no delay.', () => go(2)],
    2: [2, delayed, '/musical/delayed/d3.mp3', yesNo, 'Yes', 'This melody has a delay.', startSection1],
    5: [1, match, '/musical/same/4tht questions.mp3.mpeg', sameDifferent, 'Same', 'These melodies are the same.', () => go(6)],
    6: [2, match, '/musical/notsame/5th questions.mp3.mpeg', sameDifferent, 'Different', 'These melodies are different.', startSection2],
    9: [1, beat, '/musical/first/t11.mp3', firstSecond, 'First', 'The first clip keeps the beeps on the beat.', () => go(10)],
    10: [2, beat, '/musical/second/t10.mp3', firstSecond, 'Second', 'The second clip keeps the beeps on the beat.', startSection3],
  };
  const tests = {
    3: [sec1Questions, currentQ1, setCurrentQ1, setScore1, delayed, yesNo, q => q.hasDelay ? 'Yes' : 'No', 4],
    7: [sec2Questions, currentQ2, setCurrentQ2, setScore2, match, sameDifferent, q => q.isSame ? 'Same' : 'Different', 8],
    11: [sec3Questions, currentQ3, setCurrentQ3, setScore3, beat, firstSecond, q => q.target, 12],
  };
  const done = step < 3 ? 0 : step === 3 ? currentQ1 : step < 7 ? 8 : step === 7 ? 8 + currentQ2 : step < 11 ? 15 : step === 11 ? 15 + currentQ3 : 20;

  const clip = (src, text, choices, extra) => <>
    <div className="player-container"><audio key={src} controls src={src} /></div>
    <p className="question-text" id="clip-question">{text}</p>
    <div className="options-container" role="radiogroup" aria-labelledby="clip-question">{choices.map(([value, label]) => <label className="option-label" key={value}>
      <input className="option-input" type="radio" name="clip" checked={exampleAnswer === value} onChange={() => setExampleAnswer(value)} />{label}
    </label>)}</div>
    {extra}
  </>;

  let screen;
  if (intros[step]) {
    const [heading, body, note, next] = intros[step];
    screen = <><h2>{heading}</h2><p style={{ margin: '.75rem 0' }}>{body}</p><p className="muted">{note}</p>
      <button className="btn" style={{ marginTop: '1.25rem' }} onClick={() => go(next)}>Hear the practice clips</button></>;
  } else if (examples[step]) {
    const [number, text, src, choices, answer, reason, next] = examples[step];
    const right = exampleAnswer === answer;
    screen = <><h2>Practice clip {number} of 2</h2>{clip(src, text, choices, <>
      {exampleAnswer && <p className={right ? 'notice good' : 'notice warn'} role="status" style={{ marginTop: '1rem' }}><span><strong>{right ? 'Correct.' : 'Not this time.'}</strong> {reason}{!right && ' Play it again, or carry on.'}</span></p>}
      <button className="btn" style={{ marginTop: '1.25rem' }} disabled={!exampleAnswer} onClick={next}>{number === 1 ? 'Next practice clip' : 'Start the questions'}</button>
    </>)}</>;
  } else if (tests[step]) {
    const [questions, current, setCurrent, setScore, text, choices, answer, next] = tests[step];
    const question = questions[current];
    const last = current === questions.length - 1;
    screen = question && <><h2>Question {current + 1} of {questions.length}</h2>{clip(question.file, text, choices,
      <button className="btn" style={{ marginTop: '1.25rem' }} disabled={!exampleAnswer} onClick={() => {
        if (exampleAnswer === answer(question)) setScore(value => value + 1);
        setExampleAnswer(null);
        if (last) setStep(next); else setCurrent(current + 1);
      }}>{last ? 'Finish this section' : 'Save and continue'}</button>)}</>;
  } else {
    screen = <><h2>All 20 questions answered</h2>
      <p className="score" style={{ marginTop: '1rem' }}><b>{Math.round((score1 + score2 + score3) / 20 * 100)}%</b></p>
      <ul className="plain" style={{ margin: '1rem 0' }}>{[['Delays in a melody', score1, 8], ['Same or different', score2, 7], ['Beeps on the beat', score3, 5]].map(([label, value, max]) => <li key={label}>{label}<span className="value">{value}/{max}</span></li>)}</ul>
      <button className="btn" onClick={submitAssessment} disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save my score'}</button></>;
  }

  return <div style={{ userSelect: 'none' }}>
    <div inert={Boolean(protocol.warning || protocol.endReason)}>
      <TestBar title="Musical assessment" timeLeft={protocol.timeLeft} warnings={protocol.warningCount} answered={done} total={20} />
      <div className="page narrow"><div className="panel pad" key={step}>{screen}</div></div>
    </div>
    <AssessmentProtocolNotice protocol={protocol} submitting={isSubmitting} />
  </div>;
}

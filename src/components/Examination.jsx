import { Fragment, useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { cleanMathText } from '../utils/mathCleaner';
import useAssessmentProtocol from '../hooks/useAssessmentProtocol';
import AssessmentProtocolNotice from './AssessmentProtocolNotice';
import AssessmentRules from './AssessmentRules';
import StudyPath from './StudyPath';
import TestBar from './TestBar';
import { assessmentApi as NODE_URL, cloudflareDemo, textbookApi as PYTHON_URL } from '../utils/api';

export default function Examination({ phase = "baseline" }) {
  const navigate = useNavigate();
  const final = phase === 'final';
  const title = final ? 'Test B' : 'Test A';
  const suffix = cloudflareDemo ? '?phase=' + phase : '';
  const draftKey = phase + 'Draft';

  const sessionId  = sessionStorage.getItem('currentSessionId');
  const topicKey   = sessionStorage.getItem('currentTopicKey');
  const language   = sessionStorage.getItem('currentLanguage') || 'English';

  const [draft] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(draftKey));
      return saved?.sessionId === sessionId ? saved : null;
    } catch { return null; }
  });
  const [submissionError, setSubmissionError] = useState('');
  const [questions, setQuestions]   = useState([]);
  const [answers, setAnswers]       = useState(draft?.answers ?? {});  // { questionIndex: studentAnswerString }
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [topicTitle, setTopicTitle] = useState('');
  const [totalMarks, setTotalMarks] = useState(0);
  const [startTime, setStartTime] = useState(draft?.startTime ?? null);
  const [examStarted, setExamStarted] = useState(Boolean(draft?.startTime));

  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!sessionId || !topicKey) { navigate('/topic-select'); return; }
    if (sessionStorage.getItem('textbookReadSessionId') !== sessionId) {
      navigate('/textbook-learn', { replace: true });
      return;
    }
    let active = true;
    const validBaseline = paper => Array.isArray(paper) && paper.length === 9
      && paper.filter(q => q.type === 'mcq').length === 5
      && paper.filter(q => q.type === 'descriptive').length === 4
      && paper.every(q => q.marks === (q.type === 'mcq' ? 1 : 5));
    const load = async () => {
      try {
        const sessionRes = await fetch(`${NODE_URL}/api/sessions/by-id/${sessionId}${suffix}`);
        if (!sessionRes.ok) throw new Error((await sessionRes.json()).error || 'Could not load your learning session');
        const session = await sessionRes.json();
        if (!active) return;
        if (session.result) {
          sessionStorage.setItem(`examResult_${phase}`, JSON.stringify({
            ...session.result, sessionId, questionsCount: session.result.review.length,
          }));
          sessionStorage.removeItem(draftKey);
          navigate(`/exam-results/${phase}`, { replace: true });
          return;
        }
        const savedRes = await fetch(`${NODE_URL}/api/sessions/${sessionId}/questions${suffix}`);
        if (!savedRes.ok) throw new Error('Could not retrieve examination questions');
        let paper = await savedRes.json();
        if (paper.length && !validBaseline(paper)) {
          throw new Error('This session uses an earlier exam format. Choose your topic again to start Test A with 5 MCQs and 4 descriptive questions.');
        }
        if (cloudflareDemo && !validBaseline(paper)) throw new Error('This paper is unavailable. Choose the topic again.');
        if (!paper.length) {
          if (!active) return;
          const generatedRes = await fetch(`${PYTHON_URL}/api/exam/generate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic_key: session.topic_key, subtopic_key: session.subtopic_key || null,
              language: session.language, topic_title: session.topic }),
          });
          const generated = await generatedRes.json();
          if (!generatedRes.ok) throw new Error(generated.detail || 'Question generation failed');
          if (!validBaseline(generated.questions)) throw new Error('The examination must contain 5 MCQs and 4 descriptive questions. Please try again.');
          if (!active) return;
          const saveRes = await fetch(`${NODE_URL}/api/sessions/${sessionId}/questions${suffix}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questions: generated.questions }),
          });
          if (!saveRes.ok && saveRes.status !== 409) throw new Error('Could not save the examination. Please try again.');
          // Render the saved paper, including on a concurrent/repeated load.
          // Submitted answer IDs must refer to the saved paper.
          const confirmed = await fetch(`${NODE_URL}/api/sessions/${sessionId}/questions${suffix}`);
          if (!confirmed.ok) throw new Error('Could not confirm saved questions');
          paper = await confirmed.json();
          if (!validBaseline(paper)) throw new Error('The saved paper uses an earlier format. Please choose your topic again.');
        }
        if (!paper.length) throw new Error('Please complete Test A first.');
        if (active) {
          setQuestions(paper);
          setTotalMarks(paper.reduce((sum, q) => sum + q.marks, 0));
          setTopicTitle(session.topic);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [navigate, sessionId, topicKey, suffix, phase, draftKey]);

  const handleAnswer = (qIndex, value) => {
    setAnswers(prev => ({ ...prev, [String(qIndex)]: value }));
  };

  const allAnswered = () => {
    return questions.every((_, i) => {
      const ans = answers[String(i)];
      return ans !== undefined && ans !== null && String(ans).trim() !== '';
    });
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmissionError('');
    setSubmitting(true);

    try {
      if (cloudflareDemo) {
        const response = await fetch(`${NODE_URL}/api/sessions/${sessionId}/attempts${suffix}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to save attempt');
        sessionStorage.setItem(`examResult_${phase}`, JSON.stringify({
          ...result, sessionId, phase, questionsCount: questions.length,
          timeTakenSecs: Math.floor((Date.now() - startTime) / 1000),
        }));
        sessionStorage.removeItem(draftKey);
        navigate(`/exam-results/${phase}`, { replace: true });
        return;
      }
      // Evaluate each answer
      let totalObtained = 0;
      const savedQuestions = questions;

      const answersPayload = [];

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const studentAns = String(answers[String(i)] || '');
        const dbQuestion = savedQuestions[i] || null;
        const questionId = dbQuestion?.id || null;

        let evalRes;
        try {
          const evalResponse = await fetch(`${PYTHON_URL}/api/exam/evaluate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question_type: q.type,
              question_text: q.text,
              correct_answer: q.correctAnswer,
              student_answer: studentAns,
              marks: q.marks,
              language,
            }),
          });
          if (!evalResponse.ok) throw new Error();
          evalRes = await evalResponse.json();
          if (!Number.isFinite(evalRes.marks_awarded)) throw new Error();
        } catch {
          throw new Error('Could not mark your answers. Please retry submission.');
        }

        totalObtained += evalRes.marks_awarded || 0;
        if (questionId) {
          answersPayload.push({
            questionId,
            studentAnswer: studentAns,
            marksAwarded: evalRes.marks_awarded || 0,
            feedback: evalRes.feedback || '',
          });
        }
      }

      // Save attempt
      const attemptRes = await fetch(`${NODE_URL}/api/sessions/${sessionId}/attempts${suffix}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phase,
          answers: answersPayload,
          totalMarksPossible: totalMarks,
          marksObtained: Math.round(totalObtained * 10) / 10,
        }),
      });

      if (!attemptRes.ok) {
        const errData = await attemptRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to save attempt');
      }

      const attemptData = await attemptRes.json();

      // Store result for the results page
      sessionStorage.setItem(`examResult_${phase}`, JSON.stringify({
        sessionId,
        marksObtained: Math.round(totalObtained * 10) / 10,
        totalMarks,
        phase,
        attemptId: attemptData.attemptId,
        questionsCount: questions.length,
        timeTakenSecs: Math.floor((Date.now() - startTime) / 1000),
      }));

      sessionStorage.removeItem(draftKey);
      navigate(`/exam-results/${phase}`, { replace: true });
    } catch (e) {
      setSubmissionError(e.message);
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const protocol = useAssessmentProtocol({ active: examStarted && !loading && !submitting && questions.length > 0,
    onForceSubmit: handleSubmit, durationSeconds: 1800,
    deadline: startTime ? startTime + 1800000 : null, initialWarnings: draft?.warnings ?? 0 });

  useEffect(() => {
    if (!examStarted || loading || submitting || error) return;
    sessionStorage.setItem(draftKey, JSON.stringify({
      sessionId, answers, startTime, warnings: protocol.warningCount,
    }));
  }, [examStarted, loading, submitting, error, sessionId, answers, startTime, protocol.warningCount,draftKey]);

  if (loading) return <div className="page narrow"><div className="skeleton" role="status" aria-label={`Preparing ${title}`}><i /><i /><i /></div></div>;

  if (error) return <div className="page narrow"><div className="panel empty">
    <h1>{title} did not open</h1><p role="alert">{error}</p>
    <button className="btn" onClick={() => navigate('/topic-select')}>Choose a topic</button>
  </div></div>;

  const lang = language === 'Tamil' ? 'ta' : 'en';
  if (!examStarted) return <div className="page narrow">
    {cloudflareDemo && <StudyPath at={final ? 3 : 1} />}
    <h1>{title}: <span lang={lang}>{topicTitle}</span></h1>
    <p style={{ marginTop: '.5rem' }}>{final ? 'These questions cover the same ideas as Test A in a different form. Answer without your notes.' : 'This test records what you know now. You will study the topic again before Test B. Written questions are about this topic. The multiple choice questions also cover nearby topics in this chapter.'}</p>
    <dl className="facts">
      <div><dt>Questions</dt><dd>5 multiple choice, 4 written</dd></div>
      <div><dt>Marks</dt><dd>{totalMarks}</dd></div>
      <div><dt>Time</dt><dd>30 minutes</dd></div>
    </dl>
    <section className="panel pad">
      <h2>Before you start</h2>
      <AssessmentRules saved />
      <button className="btn" onClick={() => { window.scrollTo(0, 0); setStartTime(Date.now()); setExamStarted(true); }}>Start {title}</button>
    </section>
  </div>;

  const answeredCount = Object.keys(answers).filter(k => String(answers[k]).trim() !== '').length;
  const sections = [
    ['Multiple choice', questions.filter(q => q.type === 'mcq')],
    ['Written answers', questions.filter(q => q.type === 'descriptive')],
  ];

  return <>
    <AssessmentProtocolNotice protocol={protocol} submitting={submitting} />
    <div inert={Boolean(submitting || protocol.warning || protocol.endReason)}>
      <TestBar title={title} note={topicTitle} timeLeft={protocol.timeLeft} warnings={protocol.warningCount} answered={answeredCount} total={questions.length} />
      <div className="page narrow">
        <div className="paper">
          {sections.map(([heading, items]) => <Fragment key={heading}>
            <h2>{heading}</h2>
            {items.map(q => {
              const index = questions.indexOf(q);
              return <div key={index} className="question-card" lang={lang} role="group" aria-labelledby={`question-${index}`}>
                <div className="weight-badge" lang="en">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</div>
                <p className="question-text" id={`question-${index}`}>{index + 1}. {cleanMathText(q.text)}</p>
                {q.options ? <div className="options-container">{q.options.map((option, choice) => <label key={choice} className="option-label">
                  <input type="radio" className="option-input" name={`q_${index}`} checked={answers[String(index)] === String(choice)} onChange={() => handleAnswer(index, String(choice))} />
                  {cleanMathText(option)}
                </label>)}</div>
                  : <textarea maxLength={4000} aria-labelledby={`question-${index}`} placeholder={lang === 'ta' ? 'உன் சொந்தச் சொற்களில் எழுது.' : 'Write in your own words. Two to four sentences is enough.'}
                    value={answers[String(index)] || ''} onChange={e => handleAnswer(index, e.target.value)} />}
              </div>;
            })}
          </Fragment>)}
        </div>
        {submissionError && <p className="notice bad" role="alert" style={{ marginTop: '1rem' }}>{submissionError} Your answers are still here.</p>}
        <div className="submit-row">
          {allAnswered() ? <span>All {questions.length} questions answered.</span> : <button className="btn back-btn" type="button" onClick={() => {
            const first = questions.findIndex((_, i) => !answers[i]?.trim());
            const input = document.querySelectorAll('.question-card')[first]?.querySelector('input, textarea');
            input?.scrollIntoView({ block: 'center' });
            input?.focus({ preventScroll: true });
          }}>{questions.length - answeredCount} left. Go to the next unanswered question</button>}
          <button className="btn" onClick={handleSubmit} disabled={submitting || !allAnswered()}>{submitting ? 'Marking your answers…' : `Submit ${title}`}</button>
        </div>
      </div>
    </div>
  </>;
}

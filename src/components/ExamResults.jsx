import { cloudflareDemo } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import StudyPath from './StudyPath';

export default function ExamResults({ phase = 'baseline' }) {
  const navigate = useNavigate();
  const sessionId = sessionStorage.getItem('currentSessionId');
  const title = phase === 'baseline' ? 'Test A' : 'Test B';
  let result;
  try { result = JSON.parse(sessionStorage.getItem('examResult_' + phase) || 'null'); }
  catch { result = null; }

  if (!result || String(result.sessionId) !== sessionId) return <div className="page narrow"><div className="panel empty">
    <h1>No {title} result yet</h1><p>Open a topic and submit {title} to see your marks here.</p>
    <button className="btn" onClick={() => navigate('/topic-select')}>Choose a topic</button>
  </div></div>;

  const review = result.review ?? [];
  const lang = sessionStorage.getItem('currentLanguage') === 'Tamil' ? 'ta' : 'en';
  const part = type => result.sections?.[type] ?? Math.round(10 * review.filter(q => q.type === type).reduce((sum, q) => sum + q.earned, 0)) / 10;
  const next = phase === 'baseline'
    ? ['Study the topic again, then take Test B', 'Watch, read or listen to the same topic. Your answers and feedback open after Test B, so the second test stays fair.', 'Study this topic', '/learning']
    : ['Compare your two tests', 'See both scores side by side and review each answer.', 'Compare Test A and Test B', '/compare'];

  return <div className="page narrow">
    {cloudflareDemo && <StudyPath at={phase === 'baseline' ? 2 : 4} />}
    <h1>{title} submitted</h1>
    <p className="muted" lang={lang} style={{ marginTop: '.3rem' }}>{sessionStorage.getItem('currentTopicTitle')}</p>
    <section className="panel pad" style={{ margin: '1.5rem 0' }} aria-label="Your marks">
      <p className="score"><b>{result.marksObtained}</b> out of {result.totalMarks} marks</p>
      {(result.sections || review.length > 0) && <ul className="plain" style={{ marginTop: '1rem' }}>
        <li>Multiple choice<span className="value">{part('mcq')}/5</span></li>
        <li>Written answers<span className="value">{part('descriptive')}/20</span></li>
      </ul>}
      <p className="muted" style={{ marginTop: '.75rem' }}>{result.ai ? 'Gemini estimated your written marks.' : 'Written marks are estimated from the key ideas in your answer. Ask your teacher to check them.'}</p>
    </section>
    {cloudflareDemo && <section className="next"><div><h2>{next[0]}</h2><p>{next[1]}</p></div>
      <button className="btn" onClick={() => navigate(next[3])}>{next[2]}</button></section>}
    {!cloudflareDemo && review.length > 0 && <section className="block"><h2>Your answers</h2>
      <div className="paper">{review.map((item, i) => <div className="question-card" key={i} lang={lang}>
        <div className="weight-badge">{item.earned}/{item.marks}</div>
        <p className="question-text">{i + 1}. {item.text}</p>
        <p style={{ marginTop: '.5rem', whiteSpace: 'pre-wrap' }}>{item.answer || 'No answer'}</p>
        {item.feedback && <small className="muted">{item.feedback}</small>}
      </div>)}</div></section>}
    <p style={{ marginTop: '1.5rem' }}><button className="btn back-btn" onClick={() => navigate('/topic-select')}>Choose another topic</button></p>
  </div>;
}

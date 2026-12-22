import { useNavigate } from 'react-router-dom';

export default function ExamResults() {
  const navigate = useNavigate();
  const sessionId = sessionStorage.getItem('currentSessionId');
  let result;
  try { result = JSON.parse(sessionStorage.getItem('examResult_baseline') || 'null'); }
  catch { result = null; }

  if (!result || String(result.sessionId) !== sessionId) {
    return <div className="page"><div className="card">
      <h1>No Test A submission found</h1>
      <p>Choose a topic and complete its textbook reading before taking Test A.</p>
      <button className="btn" onClick={() => navigate('/topic-select')}>Choose a topic</button>
    </div></div>;
  }

  const review = result.review ?? [];
  const sectionScore = type => Math.round(10 * review.filter(q => q.type === type)
    .reduce((sum, q) => sum + q.earned, 0)) / 10;
  return <div className="page" style={{ maxWidth: 760, paddingTop: '2rem' }}>
    <section className="card" style={{ width: '100%', padding: '2rem', textAlign: 'center' }}>
      <h1>Test A submitted</h1>
      <p style={{ margin: '1rem 0' }}>Your answers for <strong>{sessionStorage.getItem('currentTopicTitle')}</strong> have been recorded.</p>
      <p style={{ fontSize: '2rem', fontWeight: 800, color: '#3453df' }}>
        {result.marksObtained} / {result.totalMarks} marks
      </p>
      {review.length > 0 && <>
        <p>Multiple choice {sectionScore('mcq')} / 5 · Written answers {sectionScore('descriptive')} / 20</p>
        <p style={{ margin: '1rem 0', color: '#53627e' }}>Written marks are estimates based on matching words in the lesson. A correct explanation in different words may receive fewer marks.</p>
        <details style={{ textAlign: 'left', marginBottom: '1.5rem', overflowWrap: 'anywhere' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Review your {review.length} answers</summary>
          {review.map((item, index) => <article key={index} style={{ padding: '1rem 0', borderBottom: '1px solid #dce2f1' }}>
            <strong>Q{index + 1} · {item.earned} / {item.marks}</strong>
            <p>{item.text}</p>
            <p style={{ color: '#53627e', whiteSpace: 'pre-wrap' }}>{item.answer || 'No answer submitted'}</p>
          </article>)}
        </details>
      </>}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        <button className="btn" onClick={() => navigate('/results')}>View intelligence profile</button>
        <button className="btn secondary-btn" onClick={() => navigate('/topic-select')}>Choose another topic</button>
      </div>
    </section>
  </div>;
}

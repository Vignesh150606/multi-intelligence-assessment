import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import StudyPath from './StudyPath';
import { cloudflareDemo, loadDemoCurriculum, textbookApi } from '../utils/api';

export default function TextbookLearn() {
  const navigate = useNavigate();
  const sessionId  = sessionStorage.getItem('currentSessionId');
  const topicKey   = sessionStorage.getItem('currentTopicKey');
  const subtopicKey = sessionStorage.getItem('currentSubtopicKey');
  const language   = sessionStorage.getItem('currentLanguage') || 'English';

  const [size, setSize] = useState(1);
  const [content, setContent]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [readConfirmed, setReadConfirmed] = useState(false);

  useEffect(() => {
    if (!sessionId || !topicKey) {
      navigate('/topic-select');
      return;
    }

    const fetchContent = async () => {
      try {
        if (cloudflareDemo) {
          const chapter = await loadDemoCurriculum(undefined, `${topicKey}-${language}`);
          const lesson = chapter[subtopicKey];
          if (!lesson) throw new Error('This lesson is unavailable.');
          setContent(lesson);
          return;
        }
        const res = await fetch(`${textbookApi}/api/textbook/content`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic_key: topicKey, subtopic_key: subtopicKey || null, language }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || `Status ${res.status}`);
        setContent(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [language, navigate, sessionId, topicKey, subtopicKey]);

  const handleStartTest = () => {
    sessionStorage.setItem('textbookReadSessionId', sessionId);
    navigate('/exam/baseline');
  };

  const back = <button className="btn back-btn" onClick={() => navigate('/topic-select')}><ChevronLeft size={18} /> Topics</button>;
  if (loading) return <div className="page"><div className="skeleton" role="status" aria-label="Opening the lesson"><i /><i /><i /></div></div>;
  if (error) return <div className="page">{back}<p className="notice bad" role="alert">The lesson did not open. {error}</p></div>;

  const lang = language === 'Tamil' ? 'ta' : 'en';
  const title = content.title || sessionStorage.getItem('currentTopicTitle');
  const passage = (cloudflareDemo ? content.passage || content.explanation_paragraphs?.join('\n\n') : content.textbook_excerpt || content.content) || '';

  return <div className="page">
    {back}
    {cloudflareDemo && <div style={{ marginTop: '1rem' }}><StudyPath at={0} /></div>}
    <div className="reader">
      <article>
        <h1 lang={lang}>{title}</h1>
        <p className="muted" style={{ margin: '.4rem 0 1.5rem' }}>{sessionStorage.getItem('currentChapterTitle')}</p>
        <div className="prose" lang={lang} style={{ fontSize: size + 'rem' }}>
          {passage.split(/\n{2,}/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
        </div>
        <div className="finish">
          <label className="check"><input type="checkbox" checked={readConfirmed} onChange={e => setReadConfirmed(e.target.checked)} /><span>I have read this lesson and I am ready for Test A.</span></label>
          <p id="test-instructions" className="muted" style={{ margin: '.25rem 0 1rem' }}>The next page explains the test. The 30-minute timer starts only when you select Start Test A.</p>
          <button className="btn" onClick={handleStartTest} disabled={!readConfirmed} aria-describedby="test-instructions">Continue to Test A</button>
        </div>
      </article>
      <aside>
        <div className="reading-tools" role="group" aria-label="Text size">
          <span style={{ marginRight: 'auto' }}>Text size</span>
          <button aria-label="Decrease text size" disabled={size <= 1} onClick={() => setSize(size - .125)}>A−</button>
          <button aria-label="Increase text size" disabled={size >= 1.5} onClick={() => setSize(size + .125)}>A+</button>
        </div>
        {content.brief_points?.length > 0 && <section lang={lang}>
          <h2>{lang === 'ta' ? 'முக்கியக் கருத்துகள்' : 'Key points'}</h2>
          <ul className="points">{content.brief_points.map((point, i) => <li key={i}>{point}</li>)}</ul>
        </section>}
        {content.source_url && <p><a href={content.source_url} target="_blank" rel="noreferrer">Open the original textbook, pages {content.page_start} to {content.page_end}</a></p>}
      </aside>
    </div>
  </div>;
}

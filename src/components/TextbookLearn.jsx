// src/components/TextbookLearn.jsx
// Phase 1: Concise Topic Overview & Brief Key Concepts before Baseline Examination (Test A).
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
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

  if (loading) {
    return (
      <div className="page reading-page" style={{ justifyContent: 'center', paddingTop: '4rem' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={44} color="#3453df" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }} />
          <h2 className="glow-text">Loading Textbook Reading...</h2>
          <p style={{ color: '#53627e' }}>Preparing your Class 6 Science passage...</p>
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page reading-page" style={{ paddingTop: '2rem' }}>
        <button className="btn back-btn" onClick={() => navigate('/topic-select')}>← Back to Topic Selection</button>
        <div className="card" style={{ textAlign: 'center', color: '#9b514b', marginTop: '2rem', padding: '2rem' }}>
          <AlertCircle size={40} style={{ margin: '0 auto 1rem auto' }} />
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}> Could not load textbook reading</p>
          <p style={{ color: '#53627e', fontSize: '0.95rem' }}>{error}</p>
        </div>
      </div>
    );
  }

  const topicTitle = content?.title || sessionStorage.getItem('currentTopicTitle') || 'Science Topic';
  const briefPoints = content?.brief_points && content.brief_points.length > 0
    ? content.brief_points
    : [
        `Introduction to the fundamental scientific principles of ${topicTitle}.`,
        'Observation and classification of everyday physical phenomena and natural materials.',
        'Core scientific vocabulary, definitions, and real-world practical applications.',
        'Foundation concepts tested in the Class 6 Tamil Nadu State Board curriculum.'
      ];

  return (
    <div className="page reading-page" style={{ paddingTop: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
      <button className="btn back-btn" onClick={() => navigate('/topic-select')}>
        <ChevronLeft size={16} /> Back to Topic Selection
      </button>

      {/* Header */}
      <div style={{ width: '100%', marginBottom: '1.5rem', marginTop: '0.8rem' }}>
        <h2 className="glow-text section-title" style={{ fontSize: '1.9rem', marginBottom: '0.3rem' }}>
          {topicTitle}
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#53627e', margin: 0 }}>
          {content?.source_note || 'Tamil Nadu State Board Class 6 Science'}
        </p>
      </div>

      <div className="card">
        <div className="reading-tools" role="group" aria-label="Reading text size">
          <span>{language}</span> Text size
          <button aria-label="Decrease text size" disabled={size <= 1} onClick={() => setSize(size - .125)}>A−</button>
          <button aria-label="Increase text size" disabled={size >= 1.5} onClick={() => setSize(size + .125)}>A+</button>
        </div>
        <section aria-labelledby="textbook-passage-title" lang={language === 'Tamil' ? 'ta' : 'en'}>
          <h3 id="textbook-passage-title" style={{ marginBottom: '1rem' }}>
            {cloudflareDemo ? 'Read the lesson' : 'Read the textbook passage'}
          </h3>
          <div style={{ fontSize: size + 'rem', whiteSpace: 'pre-wrap', lineHeight: 1.9, marginBottom: '1.5rem', overflowWrap: 'anywhere' }}>
            {cloudflareDemo ? content?.explanation_paragraphs?.join('\n\n') : content?.textbook_excerpt || content?.content}
          </div>
        </section>

        <h3 style={{ marginBottom: '1rem' }}>Key points</h3>
        {/* Concise Bullet Points */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '1.6rem' }}>
          {briefPoints.map((point, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                background: '#f6f8fe',
                border: '1px solid #dce2f1',
                borderRadius: '12px',
                padding: '0.9rem 1.1rem',
              }}
            >
              <div style={{
                width: 24, height: 24, borderRadius: '50%', background: '#ebf1ff',
                color: '#3453df', fontWeight: 800, fontSize: '0.8rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px'
              }}>
                {idx + 1}
              </div>
              <div style={{ color: '#304059', fontSize: size + 'rem', lineHeight: '1.55' }}>
                {point}
              </div>
            </div>
          ))}
        </div>

        {content?.source_url && (
          <p style={{ color: '#53627e', fontSize: '.85rem', marginBottom: '1.5rem' }}>
            <a href={content.source_url} target="_blank" rel="noreferrer">Read the original textbook pages </a>
          </p>
        )}


        <p id="test-instructions" style={{ marginBottom: 12 }}>
          Tick the box to see the Test A instructions. The 30-minute timer starts on the next screen when you select <strong>Start Test A</strong>.
        </p>
        <label style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          cursor: 'pointer', userSelect: 'none',
          padding: '0.8rem', background: '#f6f8fe',
          borderRadius: '10px', border: '1px solid #dce2f1',
          marginBottom: '1.5rem'
        }}>
          <input
            type="checkbox"
            checked={readConfirmed}
            onChange={(e) => setReadConfirmed(e.target.checked)}
            style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3453df' }}
          />
          <span style={{ fontSize: '0.9rem', color: '#304059', fontWeight: 600 }}>
            I have read the textbook passage for <strong>{topicTitle}</strong> and am ready for Test A.
          </span>
        </label>

        {/* Start Button */}
        <button
          className="btn"
          onClick={handleStartTest}
          disabled={!readConfirmed}
          aria-describedby="test-instructions"
          style={{
            width: '100%',
            padding: '1rem',
            fontSize: '1.05rem',
            fontWeight: 800,
            background: readConfirmed
              ? '#3453df'
              : '#53627e',
            color: 'white',
            border: 'none',
            borderRadius: '14px',
            cursor: readConfirmed ? 'pointer' : 'not-allowed',
            boxShadow: readConfirmed ? '0 6px 18px rgba(52,83,223,0.35)' : 'none',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}
        >
          Continue to Test A  <ArrowRight size={18} />
        </button>
      </div>

      <div style={{ height: '2rem' }} />
    </div>
  );
}

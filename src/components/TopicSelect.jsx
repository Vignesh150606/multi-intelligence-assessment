// Step after Results: student selects a Class 6 Science topic and preferred language.
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { assessmentApi, cloudflareDemo, loadDemoCurriculum, textbookApi } from '../utils/api';

export default function TopicSelect({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [topics, setTopics]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [subtopics, setSubtopics] = useState([]);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [loadingSubtopics, setLoadingSubtopics] = useState(false);
  const [sectionError, setSectionError] = useState(null);
  const topicSectionRef = useRef(null);
  const [term, setTerm] = useState(1);
  const [startError, setStartError] = useState('');
  const [language, setLanguage]         = useState('English');
  const [dominantIntel, setDominantIntel] = useState(
    location.state?.dominantIntel ||
    sessionStorage.getItem('dominantIntelligence') ||
    'Spatial'
  );
  const [features,setFeatures] = useState({});
  const [useAI,setUseAI] = useState(false);
  useEffect(()=>{if (cloudflareDemo) fetch('/api/features').then(r=>r.json()).then(setFeatures).catch(()=>{});},[]);
  const [creating, setCreating]         = useState(false);

  // Fetch topics and user's dominant intelligence
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const userId = user?.id || 1;
        const [topicsData, assessRes] = await Promise.all([
          cloudflareDemo ? loadDemoCurriculum() : fetch(`${textbookApi}/api/topics`).then(response => {
            if (!response.ok) throw new Error('Could not load learning choices');
            return response.json();
          }),
          fetch(`${assessmentApi}/api/assessments/${userId}`, { cache: 'no-store' }),
        ]);
        if (!assessRes.ok) throw new Error('Could not load learning choices');
        const assessData = await assessRes.json();
        if ((!cloudflareDemo || userId === "student") && (!Array.isArray(assessData) || !['Spatial', 'Linguistic', 'Musical'].every(
          type => assessData.some(row => row.type === type && row.is_completed)))) {
          navigate('/results', { replace: true });
          return;
        }

        setTopics(topicsData.topics || []);
        if (topicsData.topics?.length) { setLoadingSubtopics(true); setSelectedTopic(topicsData.topics[0]); }

        // Calculate dominant intelligence
        if (Array.isArray(assessData) && assessData.length) {
          const sorted = [...assessData].sort((a, b) => b.score - a.score);
          if (sorted[0]?.type) {
            setDominantIntel(sorted[0].type);
            sessionStorage.setItem('dominantIntelligence', sorted[0].type);
          }
        }
      } catch {
        setError('The chapters did not load. Check your connection, then try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user?.id, navigate]);

  useEffect(() => {
    if (!selectedTopic) return;
    const controller = new AbortController();
    const choices = cloudflareDemo ? loadDemoCurriculum(controller.signal, `${selectedTopic.key}-${language}`).then(data => ({
      topics: Object.values(data)
    })) : fetch(`${textbookApi}/api/chapters/${selectedTopic.key}/topics?language=${language}`, { signal: controller.signal })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Could not load chapter topics');
        return data;
      });
    choices.then(data => { setSubtopics(data.topics); setLoadingSubtopics(false); })
      .catch(err => {
        if (err.name !== 'AbortError') { setSectionError(err.message); setLoadingSubtopics(false); }
      });
    return () => controller.abort();
  }, [selectedTopic, language]);

  const chooseChapter = chapter => {
    if (selectedTopic?.key === chapter.key) return;
    setSelectedTopic(chapter);
    setSelectedSubtopic(null);
    setSubtopics([]);
    setSectionError(null);
    setLoadingSubtopics(true);
    // On narrow screens the topics sit below the chapters.
    if (window.matchMedia('(max-width: 860px)').matches) topicSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const chooseTerm = value => {
    setTerm(value);
    const first = topics.find(t => t.term === value);
    if (first && selectedTopic?.term !== value) {
      setSelectedTopic(first);
      setSelectedSubtopic(null);
      setSubtopics([]);
      setSectionError(null);
      setLoadingSubtopics(true);
    }
  };

  const chooseLanguage = lang => {
    if (language === lang) return;
    setLanguage(lang);
    setSelectedSubtopic(null);
    setSubtopics([]);
    setSectionError(null);
    setLoadingSubtopics(Boolean(selectedTopic));
  };

  const handleStart = async () => {
    if (!selectedTopic || !selectedSubtopic) return;
    const activeIntel = dominantIntel || sessionStorage.getItem('dominantIntelligence') || 'Spatial';
    setCreating(true);
    setStartError('');

    try {
      const res = await fetch(`${assessmentApi}/api/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 1,
          topic: selectedSubtopic.title,
          topicKey: selectedTopic.key,
          subtopicKey: selectedSubtopic.key,
          language,
          dominantIntelligence: activeIntel, useAI,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create session');
      }

      const session = await res.json();
      // Clear stale exam results from any previous session so they cannot bleed into this new one
      sessionStorage.removeItem('examResult_baseline');
      sessionStorage.removeItem('baselineDraft');
      sessionStorage.removeItem('finalDraft');
      sessionStorage.removeItem('examResult_final');
      sessionStorage.removeItem('textbookReadSessionId');
      // Store session ID in sessionStorage so it survives page navigation
      sessionStorage.setItem('currentSessionId', String(session.id));
      sessionStorage.setItem('currentTopicKey', selectedTopic.key);
      sessionStorage.setItem('currentSubtopicKey', selectedSubtopic.key);
      sessionStorage.setItem('currentChapterTitle', language === 'English' ? selectedTopic.titleEn : selectedTopic.titleTa);
      sessionStorage.setItem('currentTopicTitle', selectedSubtopic.title);
      sessionStorage.setItem('currentLanguage', language);
      sessionStorage.setItem('dominantIntelligence', activeIntel);

      navigate('/textbook-learn');
    } catch (e) {
      setStartError(e.message || 'The lesson did not open. Try again.');
      setCreating(false);
    }
  };

  if (error) return <div className="page"><p className="notice bad" role="alert">{error}</p><button className="btn" onClick={() => window.location.reload()}>Try again</button></div>;
  if (loading) return <div className="page"><div className="skeleton" role="status" aria-label="Loading chapters"><i /><i /><i /><i /></div></div>;

  const tamil = language === 'Tamil';
  const title = chapter => tamil ? chapter.titleTa : chapter.titleEn;
  const lang = tamil ? 'ta' : 'en';

  return <div className="page">
    <div className="page-head">
      <div>
        <h1>Choose a topic</h1>
        <p>Read the lesson first. Test A follows, with 5 multiple-choice and 4 written questions for 25 marks.</p>
      </div>
      <div className="segments" role="group" aria-label="Reading language">
        {['English', 'Tamil'].map(value => <button key={value} lang={value === 'Tamil' ? 'ta' : 'en'} aria-pressed={language === value} onClick={() => chooseLanguage(value)}>{value === 'Tamil' ? 'தமிழ்' : value}</button>)}
      </div>
    </div>

    <div className="panel picker">
      <section aria-label="Chapters">
        <div className="segments wide" role="group" aria-label="Term" style={{ marginBottom: '1rem' }}>
          {[1, 2, 3].map(value => <button key={value} aria-pressed={term === value} onClick={() => chooseTerm(value)}>Term {value}</button>)}
        </div>
        <div className="choices" lang={lang}>
          {topics.filter(t => t.term === term).map(chapter => <button className="choice" key={chapter.key} aria-pressed={selectedTopic?.key === chapter.key} onClick={() => chooseChapter(chapter)}>
            <span className="num">{chapter.chapter}</span>{title(chapter)}
          </button>)}
        </div>
      </section>
      <section ref={topicSectionRef} aria-live="polite" aria-busy={loadingSubtopics}>
        <h2 lang={lang}>{selectedTopic ? title(selectedTopic) : 'Topics'}</h2>
        {loadingSubtopics && <div className="skeleton" aria-label="Loading topics"><i /><i /></div>}
        {sectionError && <p className="notice bad" role="alert">{sectionError}</p>}
        <div className="choices" lang={lang}>
          {subtopics.map(section => <button className="choice" key={section.key} aria-pressed={selectedSubtopic?.key === section.key} onClick={() => setSelectedSubtopic(section)}>
            <span className="num">{section.key}</span>{section.title}
            {section.page_start != null && <small className="num" lang="en">{section.page_start === section.page_end ? `p. ${section.page_start}` : `pp. ${section.page_start}–${section.page_end}`}</small>}
          </button>)}
        </div>
      </section>
    </div>

    {cloudflareDemo && <div className="aside-row">
      {features.gemini
        ? <label className="check"><input type="checkbox" checked={useAI} onChange={e => setUseAI(e.target.checked)} /><span>Write the tests with Gemini and use AI marking. Your written answers will be sent to Gemini.</span></label>
        : <ApiKeyNotice name="Gemini">AI-written tests and AI marking are off. The standard tests work without it.</ApiKeyNotice>}
      <button className="btn secondary-btn" disabled={!selectedTopic} onClick={() => navigate('/practice', { state: { chapter: selectedTopic, language } })}>Practise this chapter</button>
    </div>}

    <div className="panel launch">
      <p>{startError ? <span role="alert" style={{ color: 'var(--bad)' }}>{startError}</span> : selectedSubtopic ? <strong lang={lang}>{selectedSubtopic.key} {selectedSubtopic.title}</strong> : 'Select a topic to continue.'}</p>
      <button className="btn" onClick={handleStart} disabled={creating || !selectedSubtopic}>{creating ? 'Opening lesson…' : 'Read this lesson'}</button>
    </div>
  </div>;
}

export function ApiKeyNotice({ name, children }) {
  return <p className="notice warn"><KeyRound size={18} aria-hidden="true" /><span><strong>{name} API key needed.</strong> {children}</span></p>;
}

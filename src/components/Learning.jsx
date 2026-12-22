import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Headphones, MonitorPlay, Play } from 'lucide-react';
import { loadDemoCurriculum } from '../utils/api';
import LessonSong from './LessonSong';
import StudyPath from './StudyPath';
import { ApiKeyNotice } from './TopicSelect';

async function request(path,data){
  const res=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
  const result=await res.json();
  if(!res.ok)throw new Error(result.error||'Could not open this lesson.');
  return result;
}

function useResource(path){
  const [state,setState]=useState({});
  useEffect(()=>{
    let active=true;
    request(path).then(data=>{if(active)setState({data});}).catch(e=>{if(active)setState({error:e.message});});
    return ()=>{active=false;};
  },[path]);
  return state;
}

function Pending({error}){
  const navigate=useNavigate();
  if(!error)return <div className="page"><div className="skeleton" role="status" aria-label="Loading"><i/><i/><i/></div></div>;
  return <div className="page"><div className="panel empty"><h1>This page is not ready</h1><p role="alert">{error}</p>
    <button className="btn" onClick={()=>navigate('/topic-select')}>Choose a topic</button></div></div>;
}
const session=()=>sessionStorage.getItem('currentSessionId');
const modes=[['Spatial','Watch',MonitorPlay],['Linguistic','Read',BookOpen],['Musical','Listen',Headphones]];
const code=language=>language==='Tamil'?'ta':'en';
const mark=value=>Number(value.toFixed(1));

function Visual({lesson,notes}){
  const [library,setLibrary]=useState({});
  const [language,setLanguage]=useState(lesson.language);
  const [active,setActive]=useState(null);
  const [live,setLive]=useState({});
  const [step,setStep]=useState(0);
  const {data:features}=useResource('features');
  useEffect(()=>{loadDemoCurriculum(undefined,'videos').then(setLibrary).catch(()=>setLibrary({}));},[]);
  const list=[...(library[lesson.topic_key]?.[language]??[]),...(live.items??[])];
  async function search(){
    setLive({message:'Searching…'});
    try{setLive(await request('sessions/'+lesson.id+'/videos'));}
    catch{setLive({message:'Search is temporarily unavailable.'});}
  }
  const points=notes.brief_points;
  return <div>
    <h2>Main ideas</h2>
    {lesson.topic_key==='t2_ch7' && <div className="flow" lang={code(lesson.language)} style={{marginTop:'1rem'}}>{(lesson.language==='Tamil'?['உள்ளீடு','செயலாக்கம்','வெளியீடு']:['Input','Processing','Output']).map((label,i)=><span key={label}>{i+1}. {label}</span>)}</div>}
    <div className="idea" lang={code(lesson.language)} style={{marginTop:'1rem'}}>
      <p aria-live="polite">{points[step]}</p>
      <div className="stepper" lang="en">
        <button className="btn secondary-btn" disabled={step===0} onClick={()=>setStep(step-1)}>Previous</button>
        <button className="btn secondary-btn" disabled={step===points.length-1} onClick={()=>setStep(step+1)}>Next idea</button>
        <span className="num">{step+1} of {points.length}</span>
      </div>
    </div>
    <section className="block">
      <div className="video-head"><h2>Chapter videos</h2>
        <div className="segments" role="group" aria-label="Video language">{['English','Tamil'].map(value=><button key={value} lang={code(value)} aria-pressed={language===value} onClick={()=>{setLanguage(value);setActive(null);setLive({});}}>{value==='Tamil'?'தமிழ்':value}</button>)}</div>
      </div>
      {active && <div style={{marginTop:'1rem'}}><iframe className="lesson-video" title={active.title} allowFullScreen allow="autoplay; encrypted-media; picture-in-picture" src={'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(active.video_id)+'?autoplay=1&rel=0'}/>
        <a target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v='+encodeURIComponent(active.video_id)}>Open on YouTube</a></div>}
      <div className="videos">{list.map(v=><button key={v.video_id} className="video" aria-pressed={active===v} onClick={()=>setActive(v)}>
        <span><img src={'https://i.ytimg.com/vi/'+encodeURIComponent(v.video_id)+'/mqdefault.jpg'} alt="" loading="lazy"/><Play fill="currentColor" aria-hidden="true"/></span>{v.title}
      </button>)}</div>
      {!list.length && <p>No saved video for this chapter yet. Use the main ideas above or open the textbook pages.</p>}
      <div style={{marginTop:'1.5rem'}}>{features && (features.youtube ? <button className="btn secondary-btn" onClick={search}>Search for more videos</button> : <ApiKeyNotice name="YouTube">Live video search is off. The saved videos still play.</ApiKeyNotice>)}</div>
      <p role="status">{live.message}</p>
    </section>
  </div>;
}

export function Study(){
  const navigate=useNavigate();
  const {data:lesson,error}=useResource('sessions/by-id/'+session());
  const [notes,setNotes]=useState(null);
  const [choice,choose]=useState('');
  const [issue,setIssue]=useState('');
  useEffect(()=>{
    if(!lesson)return;
    loadDemoCurriculum(undefined,lesson.topic_key+'-'+lesson.language)
      .then(chapter=>{const item=chapter[lesson.subtopic_key];if(!item) throw Error('Section unavailable');setNotes(item);})
      .catch(e=>setIssue(e.message));
  },[lesson]);
  if(!lesson||!notes||!lesson.result)return <Pending error={error||issue||(lesson&&!lesson.result?'Take Test A first. The study activities open after it.':'')}/>;
  const mode=choice||lesson.mode||lesson.preference||'Linguistic';
  const suggested=modes.find(([id])=>id===lesson.preference)?.[1];
  async function finish(){
    try{
      await request('sessions/'+lesson.id+'/study',{mode});
      sessionStorage.setItem('textbookReadSessionId',String(lesson.id));
      navigate('/exam/final');
    }catch(e){setIssue(e.message);}
  }
  return <div className="page narrow">
    <StudyPath at={2}/>
    <div className="page-head"><div>
      <h1 lang={code(lesson.language)}>{lesson.topic}</h1>
      <p>You scored {lesson.result.marksObtained} out of 25 in Test A. Study the topic again before Test B{suggested?`. We suggest “${suggested}” from your assessment scores, and you can use all three`:''}.</p>
    </div>
      <div className="segments wide" role="group" aria-label="Study activity">{modes.map(([id,label,Icon])=><button key={id} aria-pressed={mode===id} onClick={()=>choose(id)}><Icon size={18} aria-hidden="true"/>{label}</button>)}</div>
    </div>
    <div className="panel pad">
      {mode==='Spatial'?<Visual lesson={lesson} notes={notes}/>:mode==='Musical'?<LessonSong notes={notes} language={lesson.language}/>:
        <div lang={code(lesson.language)}>
          <h2>{lesson.language==='Tamil'?'விளக்கம்':'Explanation'}</h2>
          <div className="prose" style={{marginTop:'1rem'}}>{notes.explanation_paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>
          <h2 style={{margin:'2rem 0 .8rem'}}>{lesson.language==='Tamil'?'முக்கியக் கருத்துகள்':'Key points'}</h2>
          <ul className="points">{notes.brief_points.map((p,i)=><li key={i}>{p}</li>)}</ul>
        </div>}
    </div>
    {issue && <p className="notice bad" role="alert" style={{marginTop:'1rem'}}>{issue}</p>}
    <div className="submit-row">
      <a href={notes.source_url} target="_blank" rel="noreferrer">Open textbook pages {notes.page_start} to {notes.page_end}</a>
      <button className="btn" onClick={finish}>I have studied this. Go to Test B</button>
    </div>
  </div>;
}

export function HistoryRows({rows}){
  const navigate=useNavigate();
  function open(row){
    const [topic,section]=row.section.split('/');
    for(const [key,value] of Object.entries({currentSessionId:row.id,currentTopicKey:topic,currentSubtopicKey:section,currentLanguage:row.language,currentTopicTitle:row.topic,dominantIntelligence:row.preference||'Linguistic'}))sessionStorage.setItem(key,value);
    if(row.baseline!=null)sessionStorage.setItem('textbookReadSessionId',String(row.id));
    navigate(row.final!=null?'/compare':row.mode?'/exam/final':row.baseline!=null?'/learning':'/textbook-learn');
  }
  return <div className="panel rows">{rows.map(row=><button key={row.id} className="row history-row" onClick={()=>open(row)}>
    <span><strong lang={code(row.language)}>{row.topic}</strong><small>{row.language}, {new Date(row.created.replace(' ','T')+'Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</small></span>
    <span><small>Test A</small><b>{row.baseline==null?'–':row.baseline+'/25'}</b></span>
    <span><small>Test B</small><b>{row.final==null?'–':row.final+'/25'}</b></span>
    <span className={row.final!=null?'status done':'status'}>{row.final!=null?'See comparison':row.mode?'Take Test B':row.baseline!=null?'Study again':'Continue reading'}</span>
    <ChevronRight className="go" size={20} aria-hidden="true"/>
  </button>)}</div>;
}

export function History(){
  const {data,error}=useResource('history');
  const navigate=useNavigate();
  if(!data)return <Pending error={error}/>;
  return <div className="page">
    <div className="page-head"><div><h1>Lesson history</h1><p>Open a lesson to continue from where you stopped.</p></div>
      <button className="btn" onClick={()=>navigate('/topic-select')}>Choose a topic</button></div>
    {data.length?<HistoryRows rows={data}/>:<div className="panel empty"><h2>No lessons yet</h2><p>Your lessons and both test scores will appear here after you open a topic.</p></div>}
  </div>;
}

export function Comparison(){
  const {data,error}=useResource('sessions/'+session()+'/compare');
  const navigate=useNavigate();
  if(!data?.final||!data.baseline)return <Pending error={error||(data?'Complete both tests to compare your scores.':'')}/>;
  const {baseline,final}=data;
  const part=(result,type)=>result.sections?.[type];
  const rows=[['Multiple choice',part(baseline,'mcq'),part(final,'mcq'),5],['Written answers',part(baseline,'descriptive'),part(final,'descriptive'),20],['Total',baseline.marksObtained,final.marksObtained,25]].filter(([,a,b])=>a!=null&&b!=null);
  const change=mark(final.marksObtained-baseline.marksObtained);
  const percent=value=>Math.round(value*4);
  const activity=modes.find(([id])=>id===data.mode)?.[1].toLowerCase();
  const revise=final.review.map((q,i)=>({q,i})).filter(({q})=>q.earned<q.marks/2);
  return <div className="page narrow">
    <StudyPath at={4}/>
    <div className="page-head"><div>
      <h1>{change===0?'Your score stayed the same':`${Math.abs(change)} ${Math.abs(change)===1?'mark':'marks'} ${change>0?'higher':'lower'} in Test B`}</h1>
      <p><span lang={code(data.language)}>{data.topic}</span>, studied by choosing “{activity}”.</p>
    </div></div>
    <div className="panel pad">
      <div className="compare-bars">
        <div><span>Test A, before study</span><span className="track before" aria-hidden="true"><i style={{width:percent(baseline.marksObtained)+'%'}}/></span><span className="value">{percent(baseline.marksObtained)}%</span></div>
        <div><span>Test B, after study</span><span className="track" aria-hidden="true"><i style={{width:percent(final.marksObtained)+'%'}}/></span><span className="value">{percent(final.marksObtained)}%</span></div>
      </div>
      <table className="table"><thead><tr><th scope="col">Section</th><th scope="col">Test A</th><th scope="col">Test B</th><th scope="col">Change</th></tr></thead>
        <tbody>{rows.map(([label,a,b,max])=>{const d=mark(b-a);return <tr key={label}><th scope="row">{label}</th><td>{a}/{max}</td><td>{b}/{max}</td><td className={d>0?'up':d<0?'down':undefined}>{d>0?'+':d<0?'−':''}{Math.abs(d)}</td></tr>;})}</tbody></table>
    </div>
    <p className="muted" style={{marginTop:'1rem'}}>Both tests cover the same ideas with different questions. A change can come from studying, extra practice or seeing the topic before. Written marks are estimates.</p>
    {revise.length>0 && <p style={{marginTop:'1rem'}}><strong>Revise next:</strong> Questions {revise.map(({i})=>i+1).join(', ')} scored under half marks in Test B.</p>}
    {baseline.review.length>0 && <section className="block"><h2>Question by question</h2>
      <div className="panel review">{baseline.review.map((q,i)=>{const b=final.review[i];return <details key={i}>
        <summary><span lang={code(data.language)}>{i+1}. {b.text}</span><span className="value">{q.earned} to {b.earned} of {q.marks}</span><ChevronDown size={20} aria-hidden="true"/></summary>
        <div>{[['Test A',q],['Test B',b]].map(([label,a])=><div key={label}><h3>{label}</h3><p lang={code(data.language)}>{a.text}</p><p style={{marginTop:'.5rem'}} lang={code(data.language)}><strong>{a.answer||'No answer'}</strong></p><small lang={code(data.language)}>{a.feedback}</small></div>)}</div>
      </details>;})}</div>
    </section>}
    <div className="actions" style={{marginTop:'2rem'}}>
      <button className="btn" onClick={()=>navigate('/topic-select')}>Choose another topic</button>
      <button className="btn secondary-btn" onClick={()=>navigate('/history')}>Lesson history</button>
    </div>
  </div>;
}

export function Practice(){
  const navigate=useNavigate();
  const {state}=useLocation();
  const [items,setItems]=useState([]);
  const [answers,setAnswers]=useState({});
  const [done,setDone]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{
    if(!state)return;
    loadDemoCurriculum(undefined,'practice').then(bank=>setItems(bank[state.chapter.key][state.language])).catch(()=>setError('Could not open this chapter.'));
  },[state]);
  if(!items.length)return <Pending error={error||(!state?'Choose a chapter first, then select Practise this chapter.':'')}/>;
  const lang=code(state.language);
  const objective=items.filter(item=>item.options?.length).length;
  const correct=items.filter((item,i)=>item.options?.length&&answers[i]===Number(item.correctAnswer)).length;
  return <div className="page narrow">
    <button className="btn back-btn" onClick={()=>navigate('/topic-select')}><ChevronLeft size={18}/> Topics</button>
    <div className="page-head" style={{marginTop:'.5rem'}}><div>
      <h1 lang={lang}>{lang==='ta'?state.chapter.titleTa:state.chapter.titleEn}</h1>
      <p>Chapter practice. No timer, and it does not change your test scores.</p>
    </div></div>
    {done&&<p className="notice good" role="status" style={{marginBottom:'1rem'}}>{correct} of {objective} multiple-choice answers are correct. Compare your written answers with the examples.</p>}
    <div className="paper" lang={lang}>{items.map((item,i)=>{
      const answer=Number(item.correctAnswer);
      return <div className="question-card" key={i} role="group" aria-labelledby={'practice-'+i}>
        <p className="question-text" id={'practice-'+i}>{i+1}. {item.text}</p>
        {item.options?.length?<div className="options-container">{item.options.map((option,j)=><label key={j} className={done&&j===answer?'option-label right':'option-label'}>
          <input className="option-input" type="radio" name={'practice'+i} disabled={done} onChange={()=>setAnswers({...answers,[i]:j})}/>{option}{done&&j===answer&&<small lang="en" style={{marginLeft:'auto'}}>Correct answer</small>}</label>)}</div>:
        <textarea aria-label={'Answer to question '+(i+1)} readOnly={done}/>}
        {done&&!item.options?.length&&<p className="notice good model-answer"><span><strong lang="en">Example answer.</strong> {item.correctAnswer}</span></p>}
      </div>;})}</div>
    <div className="submit-row"><span/><button className="btn" onClick={()=>{if(done)navigate('/topic-select');else{setDone(true);window.scrollTo({top:0,behavior:'smooth'});}}}>{done?'Back to topics':'Check my answers'}</button></div>
  </div>;
}

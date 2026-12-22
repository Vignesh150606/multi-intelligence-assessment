import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { cloudflareDemo } from '../utils/api';
import Auth from './Auth';
import HomeTasters from './HomeTasters';
import { Brand, SiteFooter } from './SiteChrome';
import { activities } from './studyIdeas';

function StudentAccount({onLogin,register,setRegister}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(event){
    event.preventDefault();
    const body=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      const response=await fetch('/api/auth/'+(register?'register':'login'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error);
      onLogin(data);
    } catch(e){ setError(e.message); setBusy(false); }
  }
  return <form className="student-login" onSubmit={submit}>
    <h2 id="auth-heading">{register?'Create a student account':'Student sign in'}</h2>
    <p>{register?'Choose a nickname. Leave out your real name, school and contact details.':'Continue your lessons and see your previous tests.'}</p>
    <label>Username<input name="username" required autoComplete="username" pattern="[A-Za-z0-9_\-]{3,24}" title="Use 3 to 24 letters, numbers, underscores or hyphens"/></label>
    <label>Password<input name="password" required type="password" minLength={10} maxLength={128} autoComplete={register?'new-password':'current-password'}/></label>
    {register && <small>Use at least 10 characters.</small>}
    {error && <p className="notice bad" role="alert">{error}</p>}
    <button disabled={busy} className="btn">{busy?'Please wait…':register?'Create account':'Sign in'}</button>
    <button type="button" className="btn secondary-btn" onClick={()=>{setRegister(!register);setError('')}}>{register?'Use an existing account':'Create a student account'}</button>
  </form>
}

export default function DemoStart({ onLogin }) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const dialog = useRef(null);
  const [register, setRegister] = useState(false);

  async function start(event) {
    event.preventDefault();
    if (!cloudflareDemo) return dialog.current.showModal();
    if (starting) return;
    setStarting(true);
    setError('');
    try {
      const response = await fetch('/api/demo/session', { method: 'POST' });
      if (!response.ok) throw new Error('Could not open the demo. Try again.');
      onLogin(await response.json());
    } catch (failure) {
      setError(failure.message);
      setStarting(false);
    }
  }

  const openAccount = isNew => { setRegister(isNew); dialog.current.showModal(); };
  const steps = [
    ['Read', 'Pick a chapter and read the lesson in English or Tamil.'],
    ['Take Test A', 'Nine questions, 25 marks, 30 minutes. This is your starting point.'],
    ['Study it again', 'Watch a video, read an explanation or follow a song on the same topic.'],
    ['Take Test B', 'New questions on the same ideas, with the same marks and time.'],
    ['Compare', 'See which answers improved and which ideas to revise.'],
  ].slice(0, cloudflareDemo ? 5 : 2); // The local app stops after Test A.

  return <>
    <section className="home-hero"><div>
      <div className="home-nav">
        <Brand to="/" />
        <a className="wide-only" href="#assessments">Assessments</a>
        <a className="wide-only" href="#steps">How you study</a>
        <a href="#sign-in" onClick={event => { event.preventDefault(); openAccount(false); }}>Sign in</a>
      </div>
      <div className="home-copy">
        <h1>Explore how you think in shapes, words and sound</h1>
        <div>
          <p>MIA is a multi intelligence assessment for students. Take the spatial, linguistic and musical tasks, see your three scores, and use them to choose how to study.</p>
          <form onSubmit={start}>
            <button className="btn" disabled={starting}>{starting ? 'Opening…' : cloudflareDemo ? 'Start as a guest' : 'Get started'}</button>
            {cloudflareDemo && <button className="btn secondary-btn" type="button" onClick={() => openAccount(true)}>Create an account</button>}
          </form>
          {error && <p className="notice bad" role="alert">{error}</p>}
        </div>
      </div>
      <HomeTasters />
    </div></section>
    <section className="home-block white" id="assessments"><div>
      <h2>Three assessments, three scores</h2>
      <p className="home-lead">Each score describes the tasks you completed that day. It is not a fixed measure of ability.</p>
      <div className="home-tasks">{activities.map(({ name, Icon, measures, detail, minutes, leads }) => <div key={name} data-kind={name}>
        <h3><Icon size={24} aria-hidden="true" />{name}</h3>
        <p>{measures}</p>
        <p>{detail}, {minutes} minutes</p>
        <p>{leads}</p>
      </div>)}</div>
    </div></section>
    <section className="home-block" id="steps"><div>
      <h2>{cloudflareDemo ? 'Then use your result on a real lesson' : 'Then try a real lesson'}</h2>
      <ol className="home-steps">{steps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
      <p className="home-lead">Science lessons are ready now in English and தமிழ், from the Tamil Nadu Class 6 textbooks.</p>
    </div></section>
    <SiteFooter />
    <dialog ref={dialog} aria-labelledby="auth-heading">
      <button className="icon-btn dismiss" aria-label="Close" onClick={() => dialog.current.close()}><X size={20} /></button>
      {cloudflareDemo ? <StudentAccount onLogin={onLogin} register={register} setRegister={setRegister} /> : <Auth onLogin={onLogin} />}
    </dialog>
  </>;
}

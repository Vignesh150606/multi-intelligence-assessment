import { useRef, useState } from 'react';
import { ArrowRight, ChevronDown, CircleHelp } from 'lucide-react';
import { cloudflareDemo } from '../utils/api';
import Auth from './Auth';
import BookStack from './BookStack';
import Activities from './Activities';

export default function DemoStart({ onLogin }) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const dialog = useRef(null);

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

  return <div className="landing">
    <section className="welcome">
      <div className="wrap spread">
        <div>
          <h1>How do you<br/><span>learn best?<svg viewBox="0 0 400 22" aria-hidden="true"><path d="M4 18Q165 -6 395 12Q180 7 5 22Z" fill="#ffb831"/></svg></span></h1>
          <p>Explore shapes, words and music in three activities. Use your scores to try new ways of studying Class&nbsp;6 science.</p>
          <form id="launch" onSubmit={start}>
            <button className="btn" disabled={starting}>{starting ? 'Opening demo…' : cloudflareDemo ? 'Start demo' : 'Get started'} <ArrowRight size={20}/></button>
            <a href="#guide"><CircleHelp size={21}/> How it works</a>
          </form>
          {error && <p role="alert">{error}</p>}
        </div>
        <BookStack/>
      </div>
    </section>
    <section className="wrap" id="activities">
      <h2>Explore the assessments</h2>
      <Activities/>
    </section>
    <section className="wrap" id="guide">
      <h2>How it works</h2>
      {[
        ['Choose an assessment', 'Start with any activity. Read the instructions first. The timer starts only when you begin the assessment.'],
        ['Review your scores', 'Open My progress to compare your completed activities and try a study suggestion for each one.'],
        ['Study a science lesson', 'Read in English or Tamil, review the key points, then take Test A to check what you remember.' + (cloudflareDemo ? ' In the demo you can preview Application Software right away.' : ' Complete all three assessments to unlock the textbook.')]
      ].map(([title, body], i) => <details key={title} open={i===0}><summary>{i+1}. {title}<ChevronDown size={19}/></summary><p>{body}</p></details>)}
    </section>
    {!cloudflareDemo && <dialog ref={dialog} aria-labelledby="auth-heading">
      <button className="dismiss" aria-label="Close" onClick={() => dialog.current.close()}>×</button>
      <Auth onLogin={onLogin}/>
    </dialog>}
  </div>;
}

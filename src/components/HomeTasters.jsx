import { useEffect, useRef, useState } from 'react';
import { Play, RotateCw } from 'lucide-react';

// One small sample per assessment. None of these questions appears in the real tests.
function Options({ options, answer, picked, onPick, disabled, right, wrong }) {
  return <>
    <div className="taste-options">{options.map(option => <button type="button" key={option} disabled={disabled} aria-pressed={picked === option}
      className={picked === option ? (option === answer ? 'right' : 'wrong') : undefined} onClick={() => onPick(option)}>{option}</button>)}</div>
    <p className="taste-reply" role="status">{picked && (picked === answer ? right : wrong)}</p>
  </>;
}

// Grid positions as [across, up, towards you]. The last cube is hidden behind the wall at first.
const cubes = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [0, 0, -1]];
const sides = [
  ['front', [0, 0, 1], 'rotateY(0deg)'], ['back', [0, 0, -1], 'rotateY(180deg)'],
  ['right', [1, 0, 0], 'rotateY(90deg)'], ['left', [-1, 0, 0], 'rotateY(-90deg)'],
  ['top', [0, 1, 0], 'rotateX(90deg)'], ['base', [0, -1, 0], 'rotateX(-90deg)'],
];
const taken = new Set(cubes.map(String));
const faces = cubes.flatMap(([x, y, z]) => sides
  .filter(([, [a, b, c]]) => !taken.has(String([x + a, y + b, z + c])))
  .map(([side, , turn]) => ({ side, key: `${x}${y}${z}${side}`,
    transform: `translate3d(calc(var(--cube) * ${x - .5}), calc(var(--cube) * ${.5 - y}), calc(var(--cube) * ${z})) ${turn} translateZ(calc(var(--cube) / 2))` })));

function Spatial() {
  const [view, setView] = useState({ x: -24, y: -32 });
  const [picked, setPicked] = useState(null);
  const drag = useRef(null);
  const [held, setHeld] = useState(false);
  const release = () => { drag.current = null; setHeld(false); };
  return <section className="taste" data-kind="Spatial" aria-labelledby="taste-spatial">
    <h2 id="taste-spatial">Spatial</h2>
    <div className={held ? 'stage held' : 'stage'}
      onPointerDown={e => { if (e.target.closest('button')) return; drag.current = { px: e.clientX, py: e.clientY, ...view }; setHeld(true); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { const d = drag.current; if (d) setView({ x: Math.max(-70, Math.min(20, d.x - (e.clientY - d.py) * .4)), y: d.y + (e.clientX - d.px) * .6 }); }}
      onPointerUp={release} onPointerCancel={release}>
      <div className="solid" role="img" aria-label="A shape built from equal cubes" style={{ transform: `rotateX(${view.x}deg) rotateY(${view.y}deg)` }}>
        {faces.map(face => <i key={face.key} className={face.side} style={{ transform: face.transform }} />)}
      </div>
      <button type="button" className="stage-btn" onClick={() => setView(v => ({ ...v, y: v.y - 90 }))}><RotateCw size={17} aria-hidden="true" /> Turn it</button>
    </div>
    <p className="taste-ask">How many cubes make this shape?</p>
    <Options options={['5', '6', '7']} answer="6" picked={picked} onPick={setPicked} right="Yes. One cube hides behind the wall." wrong="Not quite. Turn the shape and look behind the wall." />
  </section>;
}

function Linguistic() {
  const [picked, setPicked] = useState(null);
  return <section className="taste" data-kind="Linguistic" aria-labelledby="taste-linguistic">
    <h2 id="taste-linguistic">Linguistic</h2>
    <div className="stage words">
      <p><span>bird</span><span>nest</span></p>
      <p><span>bee</span><span className={picked ? 'gap filled' : 'gap'}>{picked?.toLowerCase() ?? <span className="sr-only">missing word</span>}</span></p>
    </div>
    <p className="taste-ask">Which word completes the second pair?</p>
    <Options options={['Honey', 'Hive', 'Wing']} answer="Hive" picked={picked} onPick={setPicked} right="Yes. Each pair is an animal and its home." wrong="Not quite. A nest is where a bird lives." />
  </section>;
}

const rhythms = [[1, 0, 1, 1, 0, 1, 0, 0], [1, 0, 1, 0, 1, 1, 0, 0]];
const BEAT = .24;

function Musical() {
  const [picked, setPicked] = useState(null);
  const [beat, setBeat] = useState(-1);
  const [heard, setHeard] = useState(false);
  const audio = useRef(null), timer = useRef(0);
  useEffect(() => () => { clearInterval(timer.current); audio.current?.close(); }, []);

  async function play() {
    audio.current ??= new AudioContext();
    const sound = audio.current;
    await sound.resume();
    const start = sound.currentTime + .08;
    // Two beats of silence separate the rhythms.
    rhythms.forEach((rhythm, row) => rhythm.forEach((hit, step) => {
      if (!hit) return;
      const at = start + (row * 10 + step) * BEAT, tone = sound.createOscillator(), level = sound.createGain();
      tone.type = 'triangle';
      tone.frequency.value = 440;
      level.gain.setValueAtTime(.0001, at);
      level.gain.exponentialRampToValueAtTime(.35, at + .012);
      level.gain.exponentialRampToValueAtTime(.0001, at + .2);
      tone.connect(level).connect(sound.destination);
      tone.start(at);
      tone.stop(at + .22);
    }));
    clearInterval(timer.current);
    setBeat(0);
    timer.current = setInterval(() => {
      const now = Math.floor((sound.currentTime - start) / BEAT);
      if (now >= 18) { clearInterval(timer.current); setBeat(-1); setHeard(true); } else setBeat(Math.max(0, now));
    }, 40);
  }

  const playing = beat >= 0;
  return <section className="taste" data-kind="Musical" aria-labelledby="taste-musical">
    <h2 id="taste-musical">Musical</h2>
    <div className="stage beats">
      <div aria-hidden="true">{rhythms.map((rhythm, row) => <p key={row}>{rhythm.map((hit, step) =>
        <i key={step} className={[picked && hit && 'hit', beat === row * 10 + step && 'now'].filter(Boolean).join(' ')} />)}</p>)}</div>
      <button type="button" className="stage-btn" onClick={play} disabled={playing}><Play size={17} aria-hidden="true" /> {playing ? 'Playing…' : heard ? 'Play again' : 'Play two rhythms'}</button>
    </div>
    <p className="taste-ask">Are the two rhythms the same?</p>
    <Options options={['Same', 'Different']} answer="Different" picked={picked} onPick={setPicked} disabled={!heard} right="Yes. The fourth and fifth beats change." wrong="Not quite. Compare the fourth and fifth beats." />
  </section>;
}

export default function HomeTasters() {
  return <div className="tasters"><Spatial /><Linguistic /><Musical /></div>;
}

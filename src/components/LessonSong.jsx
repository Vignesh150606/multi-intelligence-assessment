import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';

// The exported verses use MI's music_learning.py. Playback stays on the device.
export default function LessonSong({notes,language}){
  const lines=notes.lyrics.split('\n').filter(line=>line.trim()&&!line.startsWith('['));
  const synth=window.speechSynthesis;
  const locale=language==='Tamil'?'ta':'en';
  const [voices,setVoices]=useState(()=>synth?.getVoices()??[]);
  const voice=voices.find(v=>v.lang.toLowerCase().startsWith(locale)&&v.localService);
  const [index,setIndex]=useState(-1);
  const [playing,setPlaying]=useState(false);
  const [silent,setSilent]=useState(false);
  const cleanup=useRef(null);
  const active=useRef(null);
  useEffect(()=>{
    const refresh=()=>setVoices(synth.getVoices());
    synth?.addEventListener('voiceschanged',refresh);
    return ()=>{synth?.removeEventListener('voiceschanged',refresh);cleanup.current?.();};
  },[synth]);
  useEffect(()=>{
    if(active.current)active.current.parentElement.scrollTop=active.current.offsetTop-48;
  },[index]);

  function play(start){
    cleanup.current?.();
    let closed=false, timeout, beat=0;
    const ctx=window.AudioContext?new AudioContext():null;
    ctx?.resume();
    function pulse(){
      if(!ctx||closed)return;
      const tones=[0,4,7,12,-3,0,4,7,-5,0,2,7,-7,-3,0,4];
      const t=ctx.currentTime;
      const oscillator=ctx.createOscillator(),gain=ctx.createGain();
      oscillator.frequency.value=261.63*2**(tones[beat++%tones.length]/12);
      oscillator.type='triangle';
      oscillator.connect(gain).connect(ctx.destination);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.055,t+.024);
      gain.gain.exponentialRampToValueAtTime(.001,t+.57);
      oscillator.start(); oscillator.stop(t+.6);
    }
    pulse();
    const rhythm=setInterval(pulse,320);
    cleanup.current=()=>{
      closed=true;
      clearTimeout(timeout);
      clearInterval(rhythm);
      if(voice)synth.cancel();
      ctx?.close();
      cleanup.current=null;
    };
    setPlaying(true);
    setSilent(false);
    function line(i){
      if(closed)return;
      if(i===lines.length){cleanup.current();setPlaying(false);setIndex(-1);return;}
      setIndex(i);
      let done=false;
      const next=()=>{
        if(closed||done)return;
        done=true;
        clearTimeout(timeout);
        timeout=setTimeout(()=>line(i+1),280);
      };
      const duration=Math.max(2300,lines[i].split(/\s+/).length*520);
      if(!voice){timeout=setTimeout(next,duration);return;}
      const speech=new SpeechSynthesisUtterance(lines[i]);
      speech.voice=voice;
      speech.lang=voice.lang;
      speech.rate=.9;
      speech.pitch=[1.04,1.2,1.12,1][i%4];
      speech.onend=next;
      speech.onerror=()=>{
        if(closed||done)return;
        setSilent(true);clearTimeout(timeout);timeout=setTimeout(next,duration);
      };
      timeout=setTimeout(next,duration*3);
      synth.speak(speech);
    }
    line(start);
  }
  return <div>
    <h2>Listen and sing along</h2>
    <p style={{marginTop:'.4rem'}}>{!voice||silent?'This device has no '+language+' voice, so the melody plays alone. Follow the highlighted line and sing it yourself.':'Your browser reads each line over a melody. Select any line to start from there.'}</p>
    <div className="actions" style={{marginTop:'1rem'}}>
      <button className="btn" onClick={()=>{if(playing){cleanup.current?.();setPlaying(false);}else play(Math.max(0,index));}}>{playing?<Pause size={18} aria-hidden="true"/>:<Play size={18} aria-hidden="true"/>}{playing?'Pause':index<0?'Play lesson':'Resume'}</button>
      <button className="btn secondary-btn" disabled={index<0} onClick={()=>play(0)}>Restart</button>
      {index>=0&&<span className="num">Line {index+1} of {lines.length}</span>}
    </div>
    <div className="lyrics" lang={locale}>{lines.map((text,i)=><button ref={i===index?active:null} key={i} aria-current={i===index?'true':undefined} onClick={()=>play(i)}>{text}</button>)}</div>
  </div>;
}

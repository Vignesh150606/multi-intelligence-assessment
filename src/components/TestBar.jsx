const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export default function TestBar({ title, note, timeLeft, warnings, answered, total }) {
  return <div className="test-bar"><div>
    <h1>{title}{note && <small>{note}</small>}</h1>
    <dl>
      {total != null && <div><dt>Answered</dt><dd>{answered}/{total}</dd></div>}
      <div className={timeLeft < 120 ? 'low' : undefined}><dt>Time left</dt><dd>{clock(timeLeft)}</dd></div>
      <div className={warnings ? 'low' : undefined}><dt>Left page</dt><dd>{warnings}/3</dd></div>
    </dl>
  </div></div>;
}

export default function AssessmentProtocolNotice({ protocol, submitting = false }) {
  if (!protocol.warning && !protocol.endReason) return null;
  const ended = Boolean(protocol.endReason);
  return <div className="protocol" role="alertdialog" aria-modal="true" aria-labelledby="protocol-title" aria-describedby="protocol-text"><div>
    <h2 id="protocol-title">{ended ? 'Time to submit' : 'Stay on this page'}</h2>
    <div id="protocol-text">
      <p>{protocol.endReason || protocol.warning.message}</p>
      {!ended && <p>You have left the test <strong>{protocol.warning.count} of 3</strong> times. The third time submits your answers.</p>}
    </div>
    <button type="button" className="btn" autoFocus disabled={submitting} onClick={ended ? protocol.retry : protocol.resume}>
      {submitting ? 'Submitting your answers…' : ended ? 'Submit my answers' : 'Return to the test'}
    </button>
  </div></div>;
}

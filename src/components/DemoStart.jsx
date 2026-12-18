import { useState } from 'react';

export default function DemoStart({ onLogin }) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  async function start() {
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

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      <section className="card">
        <h1>Multi-Intelligence Assessment</h1>
        <p>Explore the three assessments or preview Application Software and Test A in English or Tamil.</p>
        <button type="button" className="btn primary-btn" onClick={start} disabled={starting}>
          {starting ? 'Opening demo…' : 'Start demo'}
        </button>
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  );
}

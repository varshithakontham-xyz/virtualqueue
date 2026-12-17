import { useState } from 'react';
import { api, usePoll, time } from './api';

export default function Dashboard({ services }) {
  const { data: tokens, error, setError, reload } = usePoll('/tokens/mine', []);
  const [priority, setPriority] = useState(false);
  const act = (path, options) => api(path, options).then(reload).catch((e) => setError(e.message));

  function join(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    act('/tokens', { method: 'POST', body: { ...form, priority } });
  }
  return (
    <>
      <form className="card" onSubmit={join}>
        <h2>Join a queue</h2>
        <label>Service
          <select name="serviceId" required>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}, {s.desk}</option>)}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={priority} onChange={(e) => setPriority(e.target.checked)} /> Priority (emergency)</label>
        {priority && <label>Payment UTR (12 digits)<input name="utr" required pattern="\d{12}" /></label>}
        <button>Get token</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <h2>Your tokens today</h2>
      {!tokens.length && <p>No tokens yet. Join a queue to get one.</p>}
      <div className="grid">{tokens.map((t) => (
        <article key={t.id} className={`ticket ${t.status}`}>
          <p>{t.service}, {t.desk}</p>
          <strong>{t.number}</strong>
          <p><span className="badge">{t.status}</span> {t.priority && <span className="badge red">priority</span>}</p>
          {t.status === 'waiting' && <>
            <p>{t.ahead} ahead, expected {time(t.estimatedAt)}</p>
            {t.appointmentAt && <p>Appointment: {time(t.appointmentAt)}</p>}
            <button onClick={() => act(`/tokens/${t.id}/cancel`, { method: 'PATCH' })}>Cancel token</button>
          </>}
          {t.status === 'serving' && <p>It’s your turn. Go to {t.desk}.</p>}
        </article>
      ))}</div>
    </>
  );
}

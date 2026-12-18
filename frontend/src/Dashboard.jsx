import { useState } from 'react';
import { api, usePoll, time } from './api';

export default function Dashboard({ services }) {
  const { data: tokens, error, setError, reload } = usePoll('/tokens/mine', []);
  const { data: liveServices } = usePoll('/services', services);
  const [priority, setPriority] = useState(false);
  const act = (path, options) => api(path, options).then(reload).catch((e) => setError(e.message));

  function join(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    act('/tokens', { method: 'POST', body: { ...form, priority } });
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <h2>Available government services</h2>
      <div className="grid">{liveServices.map((s) => <article className="card service-card" key={s.id}>
        <div className="service-top"><h3>{s.name}</h3><span className={`state ${!s.open ? 'closed' : s.full ? 'full' : ''}`}>{!s.open ? 'Closed' : s.full ? 'Full' : 'Open'}</span></div>
        <p>{s.location} · {s.desk}</p><p>{s.waiting} people waiting · Serving {s.serving ?? '—'}</p>
        <p>Approximate wait: {s.waiting ? `${s.waiting * s.minutes} min` : 'No wait'}</p>
        <form onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const data = Object.fromEntries(new FormData(form)); act('/tokens', { method: 'POST', body: { ...data, priority } }); }}>
          <input type="hidden" name="serviceId" value={s.id} />
          {priority && <input name="utr" aria-label="UTR" placeholder="12-digit UTR" pattern="\d{12}" required />}
          <button disabled={!s.open || s.full}>Join Queue</button>
        </form>
      </article>)}</div>
      <label className="check"><input type="checkbox" checked={priority} onChange={(e) => setPriority(e.target.checked)} /> Priority request</label>
      <h2>Your tokens today</h2>
      {!tokens.length && <p>No tokens yet. Join a queue to get one.</p>}
      <div className="grid">{tokens.map((t) => (
        <article key={t.id} className={`ticket ${t.status}`}>
          <p>{t.service}, {t.desk}</p>
          <strong>{t.number}</strong>
          <p>Now serving: {t.servingToken ?? 'No token being served'}</p>
          <p><span className="badge">{t.status}</span> {t.priority && <span className="badge red">priority</span>}</p>
          {t.status === 'waiting' && <>
            <p>{t.ahead} people ahead. Estimated wait: about {Math.max(0, Math.round((new Date(t.estimatedAt) - Date.now()) / 60000))} minutes, around {time(t.estimatedAt)}.</p>
            <div className="progress-track" role="progressbar" aria-label="Queue progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={t.progress ?? 0}>
              <div className="progress-fill" style={{ width: `${t.progress ?? 0}%` }} />
            </div>
            {t.recommendedArrivalAt
              ? <p>Suggested arrival: around {time(t.recommendedArrivalAt)}. Estimate includes a {t.travelBufferMinutes}-minute travel buffer; allow extra time if needed.</p>
              : <p>Arrival guidance is unavailable until queue timing data is available.</p>}
            {t.appointmentAt && <p>Appointment: {time(t.appointmentAt)}</p>}
            <button onClick={() => act(`/tokens/${t.id}/cancel`, { method: 'PATCH' })}>Cancel token</button>
          </>}
          {t.status === 'serving' && <p>It’s your turn. Go to {t.desk}.</p>}
        </article>
      ))}</div>
    </>
  );
}

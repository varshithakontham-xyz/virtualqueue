import { useState } from 'react';
import { api, usePoll, time } from './api';

export default function Admin({ services }) {
  const [serviceId, setServiceId] = useState('consultation');
  const { data: queue, error, setError, reload } = usePoll(`/admin/queue/${serviceId}`, []);
  const { data: reports } = usePoll('/admin/reports', []);
  const act = (path, options) => api(path, options).then(reload).catch((e) => setError(e.message));
  const schedule = (id, value) => value && act(`/admin/tokens/${id}/schedule`,
    { method: 'PATCH', body: { appointmentAt: new Date(value).toISOString() } });
  return (
    <>
      <div className="grid">{reports.map((r) => (
        <div className="card" key={r.service}><b>{r.service}</b><p>{r.today} today, {r.week} in 7 days</p></div>
      ))}</div>
      <section className="card">
        <h2>Manage queue</h2>
        <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button disabled={!queue.length} onClick={() => act(`/admin/queue/${serviceId}/next`, { method: 'POST' })}>Call next</button>
        {error && <p role="alert">{error}</p>}
        {!queue.length && <p>No one is waiting.</p>}
        <ul>{queue.map((t) => (
          <li key={t.id}>
            <b>{t.number}</b>
            <span>{t.name} ({t.phone}) <span className="badge">{t.status}</span>
              {t.priority && <span className="badge red">priority, UTR {t.utr}</span>}
              {t.appointmentAt && ` ${time(t.appointmentAt)}`}</span>
            {t.status === 'waiting' && <input type="datetime-local" aria-label="Set appointment" onBlur={(e) => schedule(t.id, e.target.value)} />}
          </li>
        ))}</ul>
      </section>
    </>
  );
}

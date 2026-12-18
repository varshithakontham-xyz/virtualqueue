import { useState } from 'react';
import { api, usePoll, time } from './api';

export default function Admin({ services }) {
  const [serviceId, setServiceId] = useState('consultation');
  const { data: queue, error, setError, reload } = usePoll(`/admin/queue/${serviceId}`, []);
  const { data: reports } = usePoll('/admin/reports', []);
  const { data: serviceList, error: serviceError, setError: setServiceError, reload: reloadServices } = usePoll('/admin/services', services);
  const currentService = serviceList.find((s) => s.id === serviceId) ?? services.find((s) => s.id === serviceId) ?? {};
  const act = (path, options) => api(path, options).then(reload).catch((e) => setError(e.message));
  const schedule = (id, value) => value && act(`/admin/tokens/${id}/schedule`,
    { method: 'PATCH', body: { appointmentAt: new Date(value).toISOString() } });
  return (
    <>
      <section className="card">
        <h2>Today’s analytics</h2>
        <div className="grid">
          <p><b>{reports.served ?? 0}</b> customers served</p>
          <p><b>{reports.averageWaitMinutes == null ? '—' : `${reports.averageWaitMinutes} min`}</b> average wait</p>
          <p><b>{reports.cancelled ?? 0}</b> cancelled tokens</p>
          <p><b>{reports.busiestHour == null ? '—' : `${reports.busiestHour}–${String((Number(reports.busiestHour.slice(0, 2)) + 1) % 24).padStart(2, '0')}:00`}</b> busiest hour</p>
        </div>
        <h3>Service performance</h3>
        {!reports.services?.length && <p>No service activity recorded today.</p>}
        <ul>{(reports.services ?? []).map((r) => <li key={r.service}>
          <b>{r.service}</b><span>{r.served} served · {r.cancelled} cancelled · avg wait {r.averageWaitMinutes == null ? '—' : `${r.averageWaitMinutes} min`} · avg service {r.averageServiceMinutes == null ? '—' : `${r.averageServiceMinutes} min`}</span>
        </li>)}</ul>
      </section>
      <section className="card">
        <h2>Queue &amp; Service Management</h2>
        {serviceError && <p role="alert">{serviceError}</p>}
        <div className="tabs">{serviceList.map((s) => <button className={s.id === serviceId ? 'active-tab' : 'tab'} key={s.id} onClick={() => setServiceId(s.id)}>{s.name}</button>)}</div>
        <div className="service-settings">
          <div><b>{currentService.name}</b><p>{currentService.location} · {currentService.desk}</p><p>Today’s appointments: {queue.filter((t) => t.appointmentAt).length} · Pending requests: 0</p></div>
          <form key={serviceId} onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); try { await api(`/admin/services/${serviceId}`, { method: 'PATCH', body: { ...f, open: f.open === 'true', minutes: Number(f.minutes) } }); reloadServices(); } catch (err) { setServiceError(err.message); } }} className="settings-form">
            <label>Service status<select name="open" defaultValue={String(currentService.open)}><option value="true">Open</option><option value="false">Closed</option></select></label>
            <label>Duration (minutes)<input name="minutes" type="number" min="1" max="240" defaultValue={currentService.minutes} required /></label>
            <label>Opens<input name="opensAt" type="time" defaultValue={currentService.opensAt} required /></label>
            <label>Closes<input name="closesAt" type="time" defaultValue={currentService.closesAt} required /></label>
            <button>Save service</button>
          </form>
        </div>
        <div className="serving-panel"><div><span>Currently serving</span><strong>{queue.find((t) => t.status === 'serving')?.number ?? '—'}</strong><small>{currentService.desk}</small></div>
          <button disabled={!queue.some((t) => t.status === 'waiting') || queue.some((t) => t.status === 'serving')} onClick={() => act(`/admin/queue/${serviceId}/next`, { method: 'POST' })}>Call Next Token</button>
        </div>
        <h3>Waiting Tokens</h3>
        {error && <p role="alert">{error}</p>}
        {!queue.length && <p>No tokens for this service today.</p>}
        <ul>{queue.map((t) => (
          <li key={t.id}>
            <b>{t.number}</b>
            <span>{t.name} ({t.phone}) <span className="badge">{t.status}</span>
              {t.priority && <span className="badge red">priority, UTR {t.utr}</span>}
              {t.appointmentAt && ` ${time(t.appointmentAt)}`}</span>
            {t.status === 'serving' && <>
              <button onClick={() => act(`/admin/tokens/${t.id}/status`, { method: 'PATCH', body: { status: 'done' } })}>Complete</button>
              <button onClick={() => act(`/admin/tokens/${t.id}/status`, { method: 'PATCH', body: { status: 'skipped' } })}>Skip</button>
            </>}
            {t.status === 'waiting' && <label className="slot-control">Set appointment<input type="datetime-local" aria-label="Set appointment" onBlur={(e) => schedule(t.id, e.target.value)} /></label>}
          </li>
        ))}</ul>
      </section>
    </>
  );
}

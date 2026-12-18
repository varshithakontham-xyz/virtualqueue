import { useEffect, useState } from 'react';
import { usePoll } from './api';

function Board({ service }) {
  const { data, error } = usePoll(`/display/${service.id}`, { serving: null, next: [] });
  const [clock, setClock] = useState(new Date());
  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(timer); }, []);
  return (
    <article className="board tv-board">
      <header className="tv-header"><div><h1>{data.service?.name || service.name}</h1><p>{data.service?.location || service.location} · {data.desk || service.desk}</p></div><time>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></header>
      <div className="tv-content">
        <section className="now-serving">
      <p className="eyebrow">NOW SERVING</p>
      <strong>{data.serving ?? '—'}</strong>
      <h2>{data.serving == null ? 'Please wait for the next token' : `Please proceed to ${data.desk || service.desk}`}</h2>
        </section>
        <section className="up-next"><h2>UP NEXT</h2>{error ? <p>{error}</p> : data.next.length ? <div>{data.next.map((t) => <article key={t.number}><b>{t.number}</b><span>~{t.ahead * (data.service?.minutes || service.minutes)} min wait</span></article>)}</div> : <p>No one waiting</p>}</section>
      </div>
    </article>
  );
}
export default function Display({ services }) {
  const [selected, setSelected] = useState(services[0]?.id ?? '');
  useEffect(() => { if (!services.some((s) => s.id === selected)) setSelected(services[0]?.id ?? ''); }, [services, selected]);
  const service = services.find((s) => s.id === selected);
  return <div className="display-page">
    <nav className="display-services" aria-label="Select service">
      {services.map((s) => <button className={s.id === selected ? 'selected' : ''} key={s.id} onClick={() => setSelected(s.id)}>{s.name}</button>)}
    </nav>
    {service ? <Board key={service.id} service={service} /> : <p>No services available.</p>}
  </div>;
}

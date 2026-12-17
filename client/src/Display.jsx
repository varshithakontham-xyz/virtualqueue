import { usePoll } from './api';

function Board({ service }) {
  const { data, error } = usePoll(`/display/${service.id}`, { serving: null, next: [] });
  return (
    <article className="board">
      <h2>{service.name}</h2>
      <p>{service.desk}, now serving</p>
      <strong>{data.serving ?? '-'}</strong>
      <p>{error || (data.next.length ? `Next: ${data.next.join(', ')}` : 'No one waiting')}</p>
    </article>
  );
}
export default function Display({ services }) {
  return <div className="grid">{services.map((s) => <Board key={s.id} service={s} />)}</div>;
}

import { useCallback, useEffect, useState } from 'react';

export const session = () => JSON.parse(localStorage.getItem('session') || 'null');

export async function api(path, { method = 'GET', body } = {}) {
  const auth = session();
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth.token}` }) },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the server.'); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Cannot reach the server.');
  return data;
}

// Loads a path now and every 5 seconds.
export function usePoll(path, initial) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState('');
  const reload = useCallback(() => api(path)
    .then((d) => { setData(d); setError(''); })
    .catch((e) => setError(e.message)), [path]);
  useEffect(() => {
    setData(initial);
    reload();
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [reload]);
  return { data, error, setError, reload };
}
export const time = (d) => new Date(d).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

import { useState } from 'react';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body }));
    } catch (err) { setError(err.message); }
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && <><label>Name<input name="name" required /></label>
        <label>Mobile number<input name="phone" required inputMode="numeric" /></label></>}
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required minLength="8" /></label>
      {error && <p role="alert">{error}</p>}
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setNew(!isNew); setError(''); }}>
        {isNew ? 'I have an account' : 'Create a new account'}
      </button>
    </form>
  );
}

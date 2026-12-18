import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, session } from './api';
import Auth from './Auth';
import Dashboard from './Dashboard';
import Admin from './Admin';
import Display from './Display';
import './style.css';

function App() {
  const [auth, setAuth] = useState(session);
  const [board, setBoard] = useState(false);
  const [services, setServices] = useState([]);
  useEffect(() => { api('/services').then(setServices).catch(() => {}); }, []);

  const login = (data) => { localStorage.setItem('session', JSON.stringify(data)); setAuth(data); };
  const logout = () => { localStorage.removeItem('session'); setAuth(null); };
  const Home = auth?.user.role === 'admin' ? Admin : Dashboard;
  return (
    <>
      {!board && <header>
        <h1>VQueue</h1>
        <nav>
          <button onClick={() => setBoard(!board)}>{board ? 'Back' : 'Display board'}</button>
          {auth && <button onClick={logout}>Log out {auth.user.name}</button>}
        </nav>
      </header>}
      <main className={board ? 'board-main' : ''}>
        {board ? <Display services={services} /> : auth ? <Home services={services} /> : <>
          <p className="hero">Skip the waiting line. Get your token online and arrive when it’s your turn.</p>
          <Auth onLogin={login} />
        </>}
      </main>
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);

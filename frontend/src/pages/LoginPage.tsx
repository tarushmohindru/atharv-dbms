import { FormEvent, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { api, setAuthToken, type Session } from '../services/api';

export function LoginPage({ onLogin }: { onLogin: (session: Session) => void }) {
  const [email, setEmail] = useState('admin@scm.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const session = await api.login(email, password);
      setAuthToken(session.token);
      onLogin(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center p-5">
      <form onSubmit={submit} className="w-full max-w-md border border-ink/15 bg-paper p-7 shadow-panel">
        <div className="mb-8 flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center bg-rail text-paper">
            <LockKeyhole />
          </div>
          <div>
            <h1 className="text-3xl font-black">SCM Nexus</h1>
            <p className="text-sm text-ink/60">Role-based operations access</p>
          </div>
        </div>
        <label className="mb-4 block">
          <span className="mb-2 block text-xs font-bold uppercase text-ink/60">Email</span>
          <input
            className="w-full border border-ink/20 bg-white px-3 py-3 outline-none focus:border-signal"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="mb-5 block">
          <span className="mb-2 block text-xs font-bold uppercase text-ink/60">Password</span>
          <input
            className="w-full border border-ink/20 bg-white px-3 py-3 outline-none focus:border-signal"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error && <div className="mb-4 bg-red-100 px-3 py-2 text-sm font-bold text-red-800">{error}</div>}
        <button className="w-full bg-signal px-4 py-3 font-black uppercase text-white hover:bg-rail" disabled={loading}>
          {loading ? 'Signing in' : 'Sign in'}
        </button>
        <div className="mt-5 grid gap-2 text-xs text-ink/55">
          <button type="button" className="text-left hover:text-ink" onClick={() => setEmail('manager@scm.local')}>
            Manager demo
          </button>
          <button type="button" className="text-left hover:text-ink" onClick={() => setEmail('supplier@scm.local')}>
            Supplier demo
          </button>
        </div>
      </form>
    </main>
  );
}


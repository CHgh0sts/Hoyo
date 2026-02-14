'use client';

import { useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/account/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username: username || email,
          password,
        }),
      });
      const data = await res.json();
      if (data.token || res.ok) {
        if (data.token && typeof window !== 'undefined') {
          localStorage.setItem('hoyo_token', data.token);
          if (data.user) {
            localStorage.setItem('hoyo_user', JSON.stringify(data.user));
          }
        }
        window.location.href = '/';
      } else {
        setError(data.message || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      setError('Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-white">Inscription</h1>
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-6 space-y-4"
        >
          {error && (
            <div className="rounded-lg bg-red-500/20 text-red-300 px-4 py-2 text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm text-slate-200 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-600 px-4 py-2 text-slate-100"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-slate-200 mb-1">Pseudo</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-600 px-4 py-2 text-slate-100"
              placeholder="Optionnel"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-200 mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-600 px-4 py-2 text-slate-100"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-amber-500 py-2.5 font-medium text-slate-900 hover:bg-amber-400 disabled:opacity-50"
          >
            {loading ? 'Inscription...' : 'S\'inscrire'}
          </button>
        </form>
        <p className="text-center text-slate-300 text-sm mt-4">
          Déjà un compte ?{' '}
          <Link href="/login" className="text-amber-400 hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}

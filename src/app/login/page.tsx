'use client';

import { useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/account/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, password }),
      });
      const data = await res.json();
      if (data.token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('hoyo_token', data.token);
          if (data.user) {
            localStorage.setItem('hoyo_user', JSON.stringify(data.user));
          }
        }
        window.location.href = '/';
      } else {
        setError(data.message || 'Erreur de connexion');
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
        <h1 className="text-2xl font-bold text-center mb-6 text-white">Connexion</h1>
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
            <label className="block text-sm text-slate-200 mb-1">Email / Pseudo</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-600 px-4 py-2 text-slate-100"
              required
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
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="text-center text-slate-300 text-sm mt-4">
          Pas de compte ?{' '}
          <Link href="/register" className="text-amber-400 hover:underline">
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </main>
  );
}

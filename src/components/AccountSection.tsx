'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

export default function AccountSection() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    function checkAuth() {
      // Demander la sync avec l'extension (au cas où on a ouvert le site après s'être co sur l'extension)
      window.dispatchEvent(new CustomEvent('chghosts-request-sync'));
      const token = typeof window !== 'undefined' ? localStorage.getItem('hoyo_token') : null;
    const userStr = typeof window !== 'undefined' ? localStorage.getItem('hoyo_user') : null;

    if (!token) {
      setIsLoggedIn(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    // Vérifier le token côté API
    fetch(`${API_URL}/api/account/veriflogin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.valid) {
          setIsLoggedIn(true);
          try {
            const user = userStr ? JSON.parse(userStr) : null;
            setUsername(user?.username || 'Compte');
          } catch {
            setUsername('Compte');
          }
        } else {
          localStorage.removeItem('hoyo_token');
          localStorage.removeItem('hoyo_user');
          setIsLoggedIn(false);
        }
      })
      .catch(() => {
        // En cas d'erreur réseau, on affiche quand même si on a un token + user
        if (userStr) {
          setIsLoggedIn(true);
          try {
            const user = JSON.parse(userStr);
            setUsername(user?.username || 'Compte');
          } catch {
            setUsername('Compte');
          }
        } else {
          setIsLoggedIn(false);
        }
      })
      .finally(() => setLoading(false));
    }
    checkAuth();
    // Réessayer après un court délai (la sync extension peut être asynchrone)
    const t = setTimeout(checkAuth, 300);
    window.addEventListener('chghosts-auth-updated', checkAuth);
    return () => {
      clearTimeout(t);
      window.removeEventListener('chghosts-auth-updated', checkAuth);
    };
  }, []);

  async function handleLogout() {
    const token = localStorage.getItem('hoyo_token');
    if (token) {
      try {
        await fetch(`${API_URL}/api/account/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
      } catch {
        /* ignore */
      }
    }
    localStorage.removeItem('hoyo_token');
    localStorage.removeItem('hoyo_user');
    setIsLoggedIn(false);
    setUsername(null);
    window.dispatchEvent(new CustomEvent('chghosts-logout'));
    window.location.href = '/';
  }

  if (loading) {
    return (
      <div className="flex flex-wrap gap-4">
        <span className="text-slate-400 text-sm">Chargement...</span>
      </div>
    );
  }

  if (isLoggedIn && username) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/mon-compte"
          className="inline-flex items-center rounded-lg border border-slate-500 px-4 py-2 font-medium text-slate-200 hover:bg-slate-700/50 transition-colors"
        >
          Mon compte
        </Link>
        <span className="text-slate-200">
          Connecté en tant que <strong className="text-amber-400">{username}</strong>
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center rounded-lg border border-slate-500 px-5 py-2.5 font-medium text-slate-200 hover:bg-slate-700/50 transition-colors"
        >
          Déconnexion
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-4">
      <Link
        href="/login"
        className="inline-flex items-center rounded-lg bg-amber-500 px-5 py-2.5 font-medium text-slate-900 hover:bg-amber-400 transition-colors"
      >
        Connexion
      </Link>
      <Link
        href="/register"
        className="inline-flex items-center rounded-lg border border-slate-500 px-5 py-2.5 font-medium text-slate-200 hover:bg-slate-700/50 transition-colors"
      >
        Inscription
      </Link>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AccountSection from '@/components/AccountSection';
import CharacterCard from '@/components/CharacterCard';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

type Character = {
  id: string;
  externalId: string;
  name: string;
  icon: string | null;
  level: number | null;
  rarity: number | null;
  element: string | null;
  rawData?: Record<string, unknown> | null;
};

type Account = {
  id: string;
  uid: string;
  roleId: string | null;
  server: string | null;
  gameId: number;
  gameName: string;
  nickname: string | null;
  level: number | null;
  region: string | null;
  characters: Character[];
};

const GAME_COLORS: Record<number, string> = {
  1: 'from-amber-500/30 to-amber-600/10',
  2: 'from-amber-500/30 to-amber-600/10',
  6: 'from-purple-500/30 to-purple-600/10',
  8: 'from-cyan-500/30 to-cyan-600/10',
};

const GAME_IDS = [1, 2, 6, 8] as const;
const GAME_NAMES: Record<number, string> = {
  1: 'Honkai Impact 3rd',
  2: 'Genshin Impact',
  6: 'Honkai: Star Rail',
  8: 'Zenless Zone Zero',
};

export default function MonComptePage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('hoyo_token');
    if (!token) {
      setLoading(false);
      setError('Non connecté');
      return;
    }

    fetch(`${API_URL}/api/account/me/accounts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          setError('Session expirée');
          return { accounts: [] };
        }
        return res.json();
      })
      .then((data) => {
        const list = data.accounts || [];
        setAccounts(list);
        if (list.length > 0) {
          setSelectedGameId(list[0].gameId);
        }
      })
      .catch(() => setError('Impossible de charger les comptes'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="flex justify-between items-center mb-10">
          <Link
            href="/"
            className="text-slate-400 hover:text-slate-200 text-sm transition-colors"
          >
            ← Accueil
          </Link>
          <AccountSection />
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">Mon compte</h1>
        <p className="text-slate-400 mb-6">
          Vos comptes Hoyoverse et leurs personnages, synchronisés via l&apos;extension.
        </p>
        {accounts.some((a) => a.gameId === 2) && (
          <Link
            href="/mon-compte/ameliorer-equipe"
            className="inline-flex items-center rounded-lg bg-amber-500 px-4 py-2 font-medium text-slate-900 hover:bg-amber-400 transition-colors mb-6"
          >
            Améliorer une équipe
          </Link>
        )}

        {loading && (
          <div className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-12 text-center">
            <div className="inline-block w-10 h-10 border-2 border-amber-500/50 border-t-amber-400 rounded-full animate-spin mb-4" />
            <p className="text-slate-400">Chargement...</p>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
            {error === 'Non connecté' ? (
              <p>
                <Link href="/login" className="underline hover:no-underline">
                  Connectez-vous
                </Link>{' '}
                pour voir vos comptes.
              </p>
            ) : (
              <p>{error}</p>
            )}
          </div>
        )}

        {!loading && !error && accounts.length === 0 && (
          <div className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-12 text-center">
            <p className="text-slate-400 mb-4">
              Aucun compte Hoyoverse enregistré.
            </p>
            <p className="text-slate-500 text-sm">
              Utilisez l&apos;extension Nav pour récupérer vos personnages — ils seront
              automatiquement synchronisés ici.
            </p>
          </div>
        )}

        {!loading && !error && accounts.length > 0 && (
          <>
            <div className="flex flex-wrap gap-2 mb-6">
              {GAME_IDS.map((gameId) => {
                const hasAccounts = accounts.some((a) => a.gameId === gameId);
                if (!hasAccounts) return null;
                const isSelected = selectedGameId === gameId;
                return (
                  <button
                    key={gameId}
                    type="button"
                    onClick={() => setSelectedGameId(gameId)}
                    className={`rounded-lg px-4 py-2 font-medium transition-colors ${
                      isSelected
                        ? 'bg-amber-500 text-slate-900'
                        : 'border border-slate-500 text-slate-300 hover:bg-slate-700/50'
                    }`}
                  >
                    {GAME_NAMES[gameId]}
                  </button>
                );
              })}
            </div>

            {selectedGameId != null && (
              <div className="space-y-8">
                {accounts
                  .filter((a) => a.gameId === selectedGameId)
                  .map((account) => (
                    <section
                      key={account.id}
                      className={`rounded-xl border border-slate-600/50 bg-gradient-to-br ${GAME_COLORS[account.gameId] || 'from-slate-700/50 to-slate-800/50'} p-6`}
                    >
                      <div className="flex flex-wrap items-center gap-4 mb-4">
                        <h2 className="text-xl font-semibold text-white">
                          {account.gameName}
                        </h2>
                        <span className="text-slate-400 text-sm">
                          UID {account.uid}
                          {account.server && ` · ${account.server}`}
                          {account.nickname && ` · ${account.nickname}`}
                        </span>
                      </div>

                      {account.characters.length === 0 ? (
                        <p className="text-slate-500 text-sm">
                          Aucun personnage synchronisé pour ce compte.
                        </p>
                      ) : (
                        <div className="characters-list">
                          {account.characters.map((char) => {
                            const raw = (char.rawData ?? {}) as Record<string, unknown>;
                            const weapon = raw.weapon as { name?: string; icon?: string } | undefined;
                            const constellation = raw.actived_constellation_num as number | undefined;
                            const wEngine = raw.w_engine as { name?: string; icon?: string } | undefined;
                            const equip = raw.equip as { name?: string; icon?: string } | undefined;
                            const weaponOrEquip =
                              account.gameId === 2
                                ? weapon
                                : account.gameId === 8
                                ? wEngine
                                : equip ?? weapon;
                            return (
                              <CharacterCard
                                key={char.id}
                                name={char.name}
                                icon={char.icon}
                                level={char.level}
                                rarity={char.rarity}
                                element={char.element}
                                gameId={account.gameId}
                                weaponName={weaponOrEquip?.name}
                                weaponIcon={weaponOrEquip?.icon}
                                constellation={
                                  account.gameId === 2
                                    ? constellation
                                    : (raw.rank as number | undefined)
                                }
                              />
                            );
                          })}
                        </div>
                      )}
                    </section>
                  ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

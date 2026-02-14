'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ClipboardList, MapPin, Droplets } from 'lucide-react';
import AccountSection from '@/components/AccountSection';
import { getDayName } from '@/lib/genshin-team-data';
import {
  loadAllTeams,
  loadSavedTeam,
  loadSelectedTeamId,
  saveTeam,
  createTeam,
  deleteTeam,
  renameTeam,
  selectTeam,
  getRecommendations,
  getTodayTasks,
  type Recommendation,
  type SavedTeam,
} from '@/lib/team-utils';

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
  gameId: number;
  gameName: string;
  characters: Character[];
};

type TeamMember = Character | null;

function getDaysToFarm(recommendations: Recommendation[]): Map<number, string[]> {
  const byDay = new Map<number, string[]>();
  for (const r of recommendations) {
    if (r.days && r.bookName) {
      for (const d of r.days) {
        const existing = byDay.get(d) ?? [];
        if (!existing.includes(r.bookName)) existing.push(r.bookName);
        byDay.set(d, existing);
      }
    }
  }
  return byDay;
}

const EMPTY_CHARACTERS: Character[] = [];

export default function AmeliorerEquipePage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [teams, setTeams] = useState<SavedTeam[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([null, null, null, null]);
  const [saved, setSaved] = useState(false);
  const [charSearch, setCharSearch] = useState('');
  const [charElementFilter, setCharElementFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const genshinAccounts = accounts.filter((a) => a.gameId === 2);
  const selectedAccount = genshinAccounts.find((a) => a.id === selectedAccountId) ?? genshinAccounts[0];
  const characters = selectedAccount?.characters ?? EMPTY_CHARACTERS;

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
        const list = (data.accounts ?? []).filter((a: Account) => a.gameId === 2);
        setAccounts(list);
        if (list.length > 0) {
          setSelectedAccountId((prev) => prev || list[0].id);
        }
      })
      .catch(() => setError('Impossible de charger les comptes'))
      .finally(() => setLoading(false));
  }, []);

  // Charger les équipes et l'équipe sélectionnée quand le compte change
  useEffect(() => {
    if (!selectedAccountId) return;
    const accountTeams = loadAllTeams(selectedAccountId);
    let selId = loadSelectedTeamId(selectedAccountId);
    if (accountTeams.length > 0 && (!selId || !accountTeams.some((t) => t.id === selId))) {
      selId = accountTeams[0].id;
      selectTeam(selectedAccountId, selId);
    }
    setTeams(accountTeams);
    setSelectedTeamId(selId);
  }, [selectedAccountId]);

  // Charger les personnages de l'équipe sélectionnée
  useEffect(() => {
    if (!selectedAccountId || !characters.length) {
      setTeam([null, null, null, null]);
      return;
    }
    const savedIds = selectedTeamId
      ? teams.find((t) => t.id === selectedTeamId)?.characterIds ?? []
      : loadSavedTeam(selectedAccountId);
    const filled: TeamMember[] = [null, null, null, null];
    for (let i = 0; i < Math.min(4, savedIds.length); i++) {
      const char = characters.find((c) => c.id === savedIds[i]);
      if (char) filled[i] = char;
    }
    setTeam(filled);
  }, [selectedAccountId, selectedTeamId, teams, characters]);

  const teamLevel = Math.floor(
    (team.filter(Boolean).reduce((s, c) => s + (c?.level ?? 0), 0) /
      Math.max(1, team.filter(Boolean).length)) || 0
  );
  const recommendations = getRecommendations(team, teamLevel);
  const daysToFarm = getDaysToFarm(recommendations);
  const today = new Date().getDay();
  const todayTasks = getTodayTasks(team, recommendations, today);

  function handleSaveTeam() {
    if (!selectedAccountId) return;
    const ids = team.filter((t): t is Character => t != null).map((t) => t.id);
    saveTeam(selectedAccountId, ids, selectedTeamId ?? undefined);
    if (!selectedTeamId) {
      const accountTeams = loadAllTeams(selectedAccountId);
      const selId = loadSelectedTeamId(selectedAccountId);
      setTeams(accountTeams);
      setSelectedTeamId(selId);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleCreateTeam() {
    if (!selectedAccountId) return;
    const name = `Équipe ${teams.length + 1}`;
    const id = createTeam(selectedAccountId, name);
    setTeams(loadAllTeams(selectedAccountId));
    setSelectedTeamId(id);
    setTeam([null, null, null, null]);
  }

  function handleDeleteTeam(tid: string) {
    if (!selectedAccountId) return;
    deleteTeam(selectedAccountId, tid);
    setTeams(loadAllTeams(selectedAccountId));
    const newSel = loadSelectedTeamId(selectedAccountId);
    setSelectedTeamId(newSel);
    if (tid === selectedTeamId) {
      const savedIds = newSel ? teams.find((t) => t.id === newSel)?.characterIds ?? [] : [];
      const filled: TeamMember[] = [null, null, null, null];
      for (let i = 0; i < Math.min(4, savedIds.length); i++) {
        const char = characters.find((c) => c.id === savedIds[i]);
        if (char) filled[i] = char;
      }
      setTeam(filled);
    }
  }

  function handleSelectTeam(tid: string) {
    if (!selectedAccountId) return;
    selectTeam(selectedAccountId, tid);
    setSelectedTeamId(tid);
  }

  function handleRenameTeam(t: SavedTeam) {
    const name = window.prompt('Nom de l\'équipe :', t.name);
    if (name?.trim() && selectedAccountId) {
      renameTeam(selectedAccountId, t.id, name.trim());
      setTeams(loadAllTeams(selectedAccountId));
    }
  }

  function addToTeam(char: Character) {
    const idx = team.findIndex((t) => !t);
    if (idx >= 0 && !team.some((t) => t?.id === char.id)) {
      const next = [...team];
      next[idx] = char;
      setTeam(next);
    }
  }

  function removeFromTeam(idx: number) {
    const next = [...team];
    next[idx] = null;
    setTeam(next);
  }

  if (loading || error) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
        <div className="mx-auto max-w-4xl px-6 py-16">
          <Link href="/mon-compte" className="text-slate-400 hover:text-slate-200 text-sm">
            ← Mon compte
          </Link>
          <AccountSection />
          {loading && (
            <div className="mt-12 rounded-xl border border-slate-600/50 bg-slate-800/50 p-12 text-center">
              <div className="inline-block w-10 h-10 border-2 border-amber-500/50 border-t-amber-400 rounded-full animate-spin" />
            </div>
          )}
          {error && !loading && (
            <div className="mt-12 rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
              {error === 'Non connecté' ? (
                <p>
                  <Link href="/login" className="underline">Connectez-vous</Link> pour accéder à cette page.
                </p>
              ) : (
                <p>{error}</p>
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  if (genshinAccounts.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
        <div className="mx-auto max-w-4xl px-6 py-16">
          <Link href="/mon-compte" className="text-slate-400 hover:text-slate-200 text-sm">
            ← Mon compte
          </Link>
          <AccountSection />
          <div className="mt-12 rounded-xl border border-slate-600/50 bg-slate-800/50 p-12 text-center">
            <p className="text-slate-400">Aucun compte Genshin Impact.</p>
            <p className="text-slate-500 text-sm mt-2">
              Synchronisez vos personnages via l&apos;extension pour utiliser cette fonctionnalité.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="flex justify-between items-center mb-10">
          <Link href="/mon-compte" className="text-slate-400 hover:text-slate-200 text-sm">
            ← Mon compte
          </Link>
          <AccountSection />
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">Améliorer une équipe</h1>
        <p className="text-slate-400 mb-8">
          Sélectionnez 4 personnages pour obtenir des conseils d&apos;amélioration et un planning de farm.
        </p>

        {genshinAccounts.length > 1 && (
          <div className="mb-6">
            <label className="text-slate-400 text-sm block mb-2">Compte</label>
            <select
              value={selectedAccountId ?? ''}
              onChange={(e) => setSelectedAccountId(e.target.value || null)}
              className="rounded-lg border border-slate-500 bg-slate-800 px-4 py-2 text-slate-200"
            >
              {genshinAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  UID {a.uid}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label className="text-slate-400 text-sm">Équipe :</label>
          <select
            value={selectedTeamId ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              if (v) handleSelectTeam(v);
            }}
            className="rounded-lg border border-slate-500 bg-slate-800 px-4 py-2 text-slate-200"
          >
            {teams.length === 0 ? (
              <option value="">Aucune équipe</option>
            ) : (
              teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))
            )}
          </select>
          {selectedTeamId && (
            <button
              type="button"
              onClick={() => handleRenameTeam(teams.find((t) => t.id === selectedTeamId)!)}
              className="rounded-lg border border-slate-500 px-3 py-2 text-sm text-slate-400 hover:bg-slate-700/50"
            >
              Renommer
            </button>
          )}
          <button
            type="button"
            onClick={handleCreateTeam}
            className="rounded-lg border border-slate-500 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/50"
          >
            + Nouvelle équipe
          </button>
          {selectedTeamId && teams.length > 1 && (
            <button
              type="button"
              onClick={() => handleDeleteTeam(selectedTeamId)}
              className="rounded-lg border border-red-500/50 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20"
            >
              Supprimer
            </button>
          )}
        </div>

        {team.some(Boolean) && (
          <section className="rounded-xl border-2 border-amber-500/50 bg-amber-500/15 p-6 mb-8">
            <h2 className="text-lg font-bold text-amber-200 mb-3 flex items-center gap-2">
              <ClipboardList className="w-5 h-5" /> À faire aujourd&apos;hui
              <span className="text-sm font-normal text-amber-300/80">({getDayName(today)})</span>
            </h2>
            {todayTasks.length > 0 ? (
              <>
              <ul className="space-y-3">
                {todayTasks.map((t, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium ${
                        t.type === 'talent'
                          ? 'bg-purple-500/40 text-purple-200'
                          : t.type === 'weapon'
                          ? 'bg-cyan-500/40 text-cyan-200'
                          : t.type === 'artifact'
                          ? 'bg-amber-500/40 text-amber-200'
                          : 'bg-blue-500/40 text-blue-200'
                      }`}
                    >
                      {t.type === 'talent' ? 'Talents' : t.type === 'weapon' ? 'Armes' : t.type === 'artifact' ? 'Artéfacts' : 'Niveau'}
                    </span>
                    <div>
                      <p className="text-slate-100 font-medium">{t.label}</p>
                      {t.detail && <p className="text-slate-400 text-sm">{t.detail}</p>}
                      {t.domainName && (
                        <p className="text-slate-500 text-xs mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" /> {t.domainName}
                          {t.resinEstimate != null && (
                            <span className="ml-2">· ~{t.resinEstimate} résine ({t.runs ?? 0} runs)</span>
                          )}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {(() => {
                const totalResin = todayTasks.reduce((s, t) => s + (t.resinEstimate ?? 0), 0);
                return totalResin > 0 ? (
                  <p className="mt-4 pt-3 border-t border-amber-500/20 text-sm text-amber-200/90 flex items-center gap-2">
                    <Droplets className="w-4 h-4" /> Résine à dépenser : ~{totalResin} / 200 par jour
                  </p>
                ) : null;
              })()}
              </>
            ) : (
              <p className="text-slate-400">
                Aucun domaine de talents ou d&apos;armes aujourd&apos;hui pour votre équipe. Vous pouvez farmer les artéfacts ou faire du monde.
              </p>
            )}
          </section>
        )}

        <section className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Équipe (4 persos)</h2>
            {team.some(Boolean) && (
              <button
                type="button"
                onClick={handleSaveTeam}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  saved
                    ? 'bg-green-500 text-white'
                    : 'bg-amber-500 text-slate-900 hover:bg-amber-400'
                }`}
              >
                {saved ? 'Sauvegardé !' : "Sauvegarder l'équipe"}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {team.map((m, i) => (
              <div
                key={i}
                className="rounded-lg border-2 border-dashed border-slate-500/50 bg-slate-900/50 min-h-[120px] flex flex-col items-center justify-center p-3"
              >
                {m ? (
                  <>
                    {m.icon && (
                      <img
                        src={m.icon}
                        alt={m.name}
                        className="w-14 h-14 rounded-lg object-cover mb-2"
                      />
                    )}
                    <span className="text-slate-200 text-sm font-medium truncate w-full text-center">
                      {m.name}
                    </span>
                    <span className="text-slate-500 text-xs">Niv. {m.level ?? '?'}</span>
                    <button
                      type="button"
                      onClick={() => removeFromTeam(i)}
                      className="mt-2 text-red-400 hover:text-red-300 text-xs"
                    >
                      Retirer
                    </button>
                  </>
                ) : (
                  <span className="text-slate-500 text-sm">Emplacement {i + 1}</span>
                )}
              </div>
            ))}
          </div>

          <h3 className="text-sm font-medium text-slate-400 mb-3">Ajouter un personnage</h3>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <input
              type="text"
              placeholder="Rechercher par nom..."
              value={charSearch}
              onChange={(e) => setCharSearch(e.target.value)}
              className="flex-1 rounded-lg border border-slate-500 bg-slate-900 px-4 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCharElementFilter(null)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  charElementFilter === null
                    ? 'bg-amber-500 text-slate-900'
                    : 'border border-slate-500 text-slate-400 hover:bg-slate-700/50'
                }`}
              >
                Tous
              </button>
              {['Pyro', 'Hydro', 'Electro', 'Cryo', 'Anemo', 'Geo', 'Dendro'].map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => setCharElementFilter(charElementFilter === el ? null : el)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    charElementFilter === el
                      ? 'bg-amber-500 text-slate-900'
                      : 'border border-slate-500 text-slate-400 hover:bg-slate-700/50'
                  }`}
                >
                  {el}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 max-h-[min(560px,70vh)] overflow-y-auto">
            {(() => {
              const available = characters.filter((c) => !team.some((t) => t?.id === c.id));
              const filtered = available.filter((c) => {
                const matchSearch =
                  !charSearch.trim() ||
                  c.name.toLowerCase().includes(charSearch.toLowerCase().trim());
                const matchElement =
                  !charElementFilter ||
                  (c.element?.toLowerCase() === charElementFilter.toLowerCase());
                return matchSearch && matchElement;
              });
              if (available.length === 0) {
                return (
                  <span className="text-slate-500 text-sm py-4">
                    Tous les persos sont dans l&apos;équipe
                  </span>
                );
              }
              if (filtered.length === 0) {
                return (
                  <span className="text-slate-500 text-sm py-4">Aucun personnage trouvé</span>
                );
              }
              return filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => addToTeam(c)}
                  className="flex items-center gap-4 w-full rounded-lg border border-slate-500 px-4 py-3 hover:bg-slate-700/50 transition-colors text-left"
                >
                  {c.icon && (
                    <img src={c.icon} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-slate-200 font-medium block truncate">{c.name}</span>
                    <span className="text-slate-500 text-xs">
                      {c.element ?? ''} · Niv. {c.level ?? '?'}
                    </span>
                  </div>
                  <span className="text-amber-400 text-xs shrink-0">
                    {'★'.repeat(c.rarity ?? 0)}
                  </span>
                </button>
              ));
            })()}
          </div>
        </section>

        {team.some(Boolean) && (
          <>
            <section className="rounded-xl border border-slate-600/50 bg-amber-500/10 p-6 mb-8">
              <h2 className="text-lg font-semibold text-white mb-4">Conseils d&apos;amélioration</h2>
              {recommendations.length === 0 ? (
                <p className="text-slate-400">
                  Votre équipe est déjà bien développée. Concentrez-vous sur les artéfacts ou les constellations.
                </p>
              ) : (
                <ul className="space-y-3">
                  {recommendations.map((r, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-3 rounded-lg p-3 ${
                        r.priority === 'high'
                          ? 'bg-amber-500/20 border border-amber-500/30'
                          : r.priority === 'medium'
                          ? 'bg-slate-700/50'
                          : 'bg-slate-800/50'
                      }`}
                    >
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded text-xs font-medium ${
                          r.type === 'level'
                            ? 'bg-blue-500/30 text-blue-200'
                            : r.type === 'talent'
                            ? 'bg-purple-500/30 text-purple-200'
                            : r.type === 'weapon'
                            ? 'bg-cyan-500/30 text-cyan-200'
                            : 'bg-amber-500/30 text-amber-200'
                        }`}
                      >
                        {r.type === 'level' ? 'Niveau' : r.type === 'talent' ? 'Talents' : r.type === 'weapon' ? 'Armes' : 'Artéfacts'}
                      </span>
                      <div>
                        <p className="text-slate-200 font-medium">
                          {r.characterName} — {r.message}
                        </p>
                        {r.detail && (
                          <p className="text-slate-500 text-sm mt-1">{r.detail}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Planning des domaines</h2>
              <p className="text-slate-400 text-sm mb-4">
                Jours où farmer les livres de talents pour votre équipe (selon les recommandations ci-dessus).
              </p>
              {daysToFarm.size === 0 ? (
                <p className="text-slate-500 text-sm">
                  Aucun farm de talents recommandé pour l&apos;instant, ou données manquantes.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((d) => {
                    const books = daysToFarm.get(d) ?? [];
                    const isToday = d === today;
                    return (
                      <div
                        key={d}
                        className={`rounded-lg p-4 ${
                          isToday ? 'ring-2 ring-amber-500 bg-amber-500/10' : 'bg-slate-900/60'
                        }`}
                      >
                        <div className="font-medium text-slate-200 flex items-center gap-2">
                          {getDayName(d)}
                          {isToday && (
                            <span className="text-amber-400 text-xs">Aujourd&apos;hui</span>
                          )}
                        </div>
                        {books.length > 0 ? (
                          <ul className="mt-2 space-y-1 text-sm text-slate-400">
                            {books.map((b) => (
                              <li key={b}>• {b}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-slate-600 text-sm">—</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

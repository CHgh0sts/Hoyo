'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ClipboardList, MapPin, Droplets, Zap } from 'lucide-react';
import {
  loadSavedTeam,
  getRecommendations,
  getTodayTasks,
  getTodayRecommendations,
  getRecommendationDisplayInfo,
  type Character,
  type Recommendation,
} from '@/lib/team-utils';
import { getDayName } from '@/lib/genshin-team-data';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

type Account = {
  id: string;
  uid: string;
  gameId: number;
  characters: Character[];
};

export default function TodayTasksWidget() {
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [tasks, setTasks] = useState<ReturnType<typeof getTodayTasks> | null>(null);
  const [todayDay, setTodayDay] = useState<number>(new Date().getDay());
  const [loading, setLoading] = useState(true);
  const [hasTeam, setHasTeam] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('hoyo_token');
    if (!token) {
      setIsLoggedIn(false);
      setLoading(false);
      return;
    }
    setIsLoggedIn(true);

    fetch(`${API_URL}/api/account/me/accounts`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.status === 401 ? { accounts: [] } : res.json()))
      .then((data) => {
        const genshin = (data.accounts ?? []).filter((a: Account) => a.gameId === 2);
        if (genshin.length === 0) {
          setLoading(false);
          return;
        }

        const account = genshin[0];
        const savedIds = loadSavedTeam(account.id);
        if (savedIds.length === 0) {
          setHasTeam(false);
          setLoading(false);
          return;
        }

        const team: (Character | null)[] = [];
        for (let i = 0; i < Math.min(4, savedIds.length); i++) {
          const char = account.characters?.find((c: Character) => c.id === savedIds[i]);
          team.push(char ?? null);
        }

        const teamLevel = Math.floor(
          team.filter(Boolean).reduce((s, c) => s + (c?.level ?? 0), 0) /
            Math.max(1, team.filter(Boolean).length)
        );
        const recs = getRecommendations(team, teamLevel);
        const today = new Date().getDay();
        setTodayDay(today);
        setRecommendations(getTodayRecommendations(recs, today));
        setTasks(getTodayTasks(team, recs, today));
        setHasTeam(true);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="rounded-xl border-2 border-amber-500/50 bg-amber-500/15 p-6 mb-8">
        <h2 className="text-lg font-bold text-amber-200 mb-3 flex items-center gap-2">
          <ClipboardList className="w-5 h-5" /> À faire aujourd&apos;hui
        </h2>
        <p className="text-slate-400">Chargement...</p>
      </section>
    );
  }

  if (!isLoggedIn) {
    return (
      <section className="rounded-xl border-2 border-amber-500/50 bg-amber-500/15 p-6 mb-8">
        <h2 className="text-lg font-bold text-amber-200 mb-3 flex items-center gap-2">
          <ClipboardList className="w-5 h-5" /> À faire aujourd&apos;hui
        </h2>
        <p className="text-slate-400 mb-4">
          <Link href="/login" className="text-amber-400 hover:text-amber-300 underline">
            Connectez-vous
          </Link>{' '}
          pour voir vos tâches recommandées.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border-2 border-amber-500/50 bg-amber-500/15 p-6 mb-8">
      <h2 className="text-lg font-bold text-amber-200 mb-3 flex items-center gap-2">
        <ClipboardList className="w-5 h-5" /> À faire aujourd&apos;hui
        <span className="text-sm font-normal text-amber-300/80">({getDayName(todayDay)})</span>
      </h2>
      {!hasTeam ? (
        <p className="text-slate-400 mb-4">
          Configurez votre équipe pour voir les tâches recommandées selon le jour.
        </p>
      ) : recommendations && recommendations.length > 0 ? (
        <>
          <ul className="space-y-3">
            {recommendations.map((r, i) => {
              const info = getRecommendationDisplayInfo(r);
              return (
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
                        ? 'bg-blue-500/40 text-blue-200'
                        : r.type === 'talent'
                        ? 'bg-purple-500/40 text-purple-200'
                        : r.type === 'weapon'
                        ? 'bg-cyan-500/40 text-cyan-200'
                        : 'bg-amber-500/40 text-amber-200'
                    }`}
                  >
                    {r.type === 'level'
                      ? 'Niveau'
                      : r.type === 'talent'
                      ? 'Talents'
                      : r.type === 'weapon'
                      ? 'Armes'
                      : 'Artéfacts'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 font-medium">
                      {r.characterName} — {r.message}
                    </p>
                    {r.detail && (
                      <p className="text-slate-500 text-sm mt-0.5">{r.detail}</p>
                    )}
                    {info.domainName && (
                      <p className="text-slate-500 text-xs mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" /> {info.domainName}
                        {info.resinEstimate != null && (
                          <span className="ml-2">
                            · ~{info.resinEstimate} résine ({info.runs ?? 0} runs)
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  {info.resinEstimate != null && (
                    <span className="shrink-0 text-amber-400/90 text-xs font-medium flex items-center gap-1">
                      {info.resinEstimate} <Zap className="w-3.5 h-3.5" />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {tasks && (() => {
            const totalResin = tasks.reduce((s, t) => s + (t.resinEstimate ?? 0), 0);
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
      <Link
        href="/mon-compte/ameliorer-equipe"
        className="inline-block mt-4 text-amber-400 hover:text-amber-300 text-sm font-medium"
      >
        {hasTeam ? 'Gérer mon équipe →' : 'Configurer mon équipe →'}
      </Link>
    </section>
  );
}

/**
 * Page d'accueil — hoyo.chghosts.fr
 * Site dédié à l'amélioration des personnages sur les jeux Hoyoverse.
 */

import Link from 'next/link';
import AccountSection from '@/components/AccountSection';
import TodayTasksWidget from '@/components/TodayTasksWidget';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://hoyoapi.chghosts.fr';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-16">
        {/* Barre compte en haut */}
        <div className="flex justify-end mb-8">
          <AccountSection />
        </div>
        {/* À faire aujourd'hui */}
        <TodayTasksWidget />
        {/* Hero */}
        <header className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 text-white">
            HoYo — CHghosts
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Ce site est là pour vous aider à améliorer vos personnages sur les
            différents jeux de Hoyoverse. Genshin Impact en principal pour
            commencer.
          </p>
        </header>

        {/* Jeux supportés */}
        <section className="mb-20">
          <h2 className="text-2xl font-semibold mb-6 text-amber-400">
            Jeux supportés
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Genshin Impact', status: 'Principal', color: 'from-amber-500/20 to-amber-600/10' },
              { name: 'Honkai: Star Rail', status: 'Bientôt', color: 'from-purple-500/20 to-purple-600/10' },
              { name: 'Zenless Zone Zero', status: 'Bientôt', color: 'from-cyan-500/20 to-cyan-600/10' },
              { name: 'Honkai Impact 3rd', status: 'Bientôt', color: 'from-rose-500/20 to-rose-600/10' },
            ].map((game) => (
              <div
                key={game.name}
                className={`rounded-xl border border-slate-600/50 bg-gradient-to-br ${game.color} p-4`}
              >
                <div className="font-medium text-slate-100">{game.name}</div>
                <div className="text-sm text-slate-300">{game.status}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Compte */}
        <section className="mb-20">
          <h2 className="text-2xl font-semibold mb-6 text-amber-400">
            Système de compte
          </h2>
          <div className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-6">
            <p className="text-slate-300 leading-relaxed mb-4">
              Créez un compte avec les informations de base (email, mot de
              passe). Vos comptes Hoyoverse seront reliés automatiquement grâce à
              l&apos;extension Nav — dès que vous les récupérez, ils sont
              enregistrés et mis à jour si vos personnages changent.
            </p>
          </div>
        </section>

        {/* API Backend */}
        <section className="rounded-xl border border-slate-600/50 bg-slate-800/50 p-6">
          <h2 className="text-2xl font-semibold mb-4 text-amber-400">
            API Backend
          </h2>
          <p className="text-slate-300 mb-2">
            L&apos;authentification et la gestion des comptes sont gérées par
            l&apos;API :
          </p>
          <code className="block rounded-lg bg-slate-900 px-4 py-2 text-amber-400 font-mono text-sm">
            {API_URL}
          </code>
        </section>

        <footer className="mt-16 text-center text-sm text-slate-400">
          <Link href="/confidentialite" className="hover:text-amber-400 transition-colors">
            Confidentialité
          </Link>
          <span className="mx-2">·</span>
          © CHghosts — Hoyoverse companion
        </footer>
      </div>
    </main>
  );
}

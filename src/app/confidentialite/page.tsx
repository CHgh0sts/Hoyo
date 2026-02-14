/**
 * Page Confidentialité — Informations collectées par l'extension Nav
 */

import Link from 'next/link';

export default function ConfidentialitePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-amber-400 text-sm mb-8 transition-colors"
        >
          ← Retour à l&apos;accueil
        </Link>

        <h1 className="text-3xl font-bold text-white mb-2">
          Politique de confidentialité
        </h1>
        <p className="text-slate-400 mb-12">
          Informations collectées et traitées par l&apos;extension Nav (CHghosts)
        </p>

        <section className="space-y-12">
          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              1. Stockage local (extension)
            </h2>
            <p className="text-slate-300 mb-4">
              L&apos;extension utilise le stockage local du navigateur pour
              fonctionner :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>
                <strong>Token d&apos;authentification</strong> — Pour connecter
                l&apos;extension au site CHghosts
              </li>
              <li>
                <strong>Informations utilisateur</strong> — Pseudo (si connecté)
              </li>
              <li>
                <strong>Codes d&apos;échange</strong> — Codes HoYoLab ajoutés
                manuellement (sauvegardés en base si connecté)
              </li>
              <li>
                <strong>Préférences</strong> — Mode backend local, port (optionnel)
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              2. Cookies HoYoLab
            </h2>
            <p className="text-slate-300 mb-4">
              L&apos;extension lit les cookies du domaine hoyolab.com pour
              accéder aux APIs Hoyoverse :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>
                <strong>account_id_v2</strong> — Identifiant de votre compte
                HoYoLab
              </li>
              <li>
                <strong>cookie_token_v2 / token_v2</strong> — Token de session
                Hoyoverse
              </li>
              <li>
                <strong>DEVICEFP</strong> — Empreinte appareil
              </li>
              <li>
                <strong>_HYVUUID / MHYUUID</strong> — Identifiant de périphérique
              </li>
              <li>
                Autres cookies nécessaires à l&apos;authentification HoYoLab
              </li>
            </ul>
            <p className="text-slate-400 text-sm mt-3">
              Ces cookies ne sont jamais modifiés par l&apos;extension. Ils sont
              envoyés au backend uniquement pour les requêtes API.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              3. Données envoyées au backend
            </h2>
            <p className="text-slate-300 mb-4">
              Lors de l&apos;utilisation, l&apos;extension envoie au serveur
              CHghosts :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>
                <strong>Cookies HoYoLab</strong> — Pour récupérer vos données de
                jeu (record card, personnages)
              </li>
              <li>
                <strong>UID / région</strong> — Identifiants de vos comptes de jeu
              </li>
              <li>
                <strong>Données de personnages</strong> — Noms, niveaux, équipement,
                armes, constellations, artéfacts
              </li>
              <li>
                <strong>Codes d&apos;échange</strong> — Pour les réclamer sur vos
                comptes
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              4. Données stockées en base de données
            </h2>
            <p className="text-slate-300 mb-4">
              Si vous créez un compte sur le site, les données suivantes sont
              enregistrées :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>
                <strong>Compte utilisateur</strong> — Email, pseudo, mot de passe
                (hashé)
              </li>
              <li>
                <strong>Sessions</strong> — Token de connexion et date d&apos;expiration
              </li>
              <li>
                <strong>Comptes Hoyoverse</strong> — UID, serveur, pseudo, niveau,
                région
              </li>
              <li>
                <strong>Personnages</strong> — Données complètes (équipement,
                talents, etc.) pour les recommandations d&apos;équipe
              </li>
              <li>
                <strong>Codes d&apos;échange</strong> — Codes sauvegardés pour
                réclamation ultérieure
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              5. Finalités
            </h2>
            <p className="text-slate-300 mb-4">
              Ces données servent uniquement à :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>Vous connecter au site et à l&apos;extension</li>
              <li>Afficher vos personnages et comptes de jeu</li>
              <li>Proposer des conseils d&apos;amélioration d&apos;équipe</li>
              <li>Gérer vos codes d&apos;échange HoYoLab</li>
              <li>Synchroniser vos données entre l&apos;extension et le site</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-amber-400 mb-4">
              6. Vos droits
            </h2>
            <p className="text-slate-300 mb-4">
              Vous pouvez à tout moment :
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-300">
              <li>Supprimer votre compte depuis le site</li>
              <li>Désinstaller l&apos;extension pour supprimer les données locales</li>
              <li>Déconnecter l&apos;extension du site</li>
              <li>Nous contacter pour exercer vos droits (accès, rectification,
                suppression)
              </li>
            </ul>
          </div>
        </section>

        <footer className="mt-16 pt-8 border-t border-slate-700 text-center text-sm text-slate-400">
          <Link href="/" className="text-amber-400 hover:text-amber-300">
            Retour à l&apos;accueil
          </Link>
          <span className="mx-2">·</span>
          © CHghosts — Extension Nav
        </footer>
      </div>
    </main>
  );
}

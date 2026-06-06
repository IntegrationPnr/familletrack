import Pricing from '@/components/ui/Pricing/Pricing';
import { createClient } from '@/utils/supabase/server';
import { getProducts, getSubscription, getUser } from '@/utils/supabase/queries';
import Link from 'next/link';
import {
  AlertTriangle,
  EyeOff,
  FileSpreadsheet,
  BarChart3,
  CalendarCheck,
  Users,
  ArrowRight,
  ChevronRight,
  CheckCircle
} from 'lucide-react';

// ─── Mockup Dashboard ────────────────────────────────────────────────────────

function DashboardMockup() {
  const membres = [
    { nom: 'Marie Kiala', famille: "Famille Lumière", statut: 'Disciple', present: true },
    { nom: 'Jean Mbemba', famille: 'Famille Grâce', statut: 'Membre', present: true },
    { nom: 'Grace Lufwa', famille: "Famille Lumière", statut: 'Coordinateur', present: false },
    { nom: 'Pierre Nzinga', famille: "Famille Espoir", statut: 'Visiteur', present: true }
  ];

  const BADGE: Record<string, string> = {
    Disciple: 'bg-[#0d3320] text-green-300',
    Membre: 'bg-blue-900 text-blue-200',
    Coordinateur: 'bg-[#3d2e00] text-[#c9a227]',
    Visiteur: 'bg-zinc-700 text-zinc-300'
  };

  return (
    <div className="rounded-2xl border border-zinc-800 overflow-hidden bg-zinc-900 shadow-2xl shadow-black/80 max-w-5xl mx-auto select-none">
      {/* Barre navigateur factice */}
      <div className="bg-zinc-800 border-b border-zinc-700 px-4 py-2.5 flex items-center gap-3">
        <div className="flex gap-1.5 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-500/60" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <div className="w-3 h-3 rounded-full bg-green-500/60" />
        </div>
        <div className="flex-1 mx-2">
          <div className="h-5 max-w-xs rounded-md bg-zinc-700 flex items-center px-3">
            <span className="text-zinc-500 text-[11px]">
              familletrack.app/dashboard/membres
            </span>
          </div>
        </div>
      </div>

      <div className="flex" style={{ height: 380 }}>
        {/* Sidebar */}
        <div className="w-44 bg-zinc-900 border-r border-zinc-800 flex flex-col p-3 gap-0.5 shrink-0">
          <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-semibold px-2 mb-2">
            Navigation
          </p>
          {(
            [
              ["Vue d'ensemble", false],
              ['Membres', true],
              ["Familles d'impact", false],
              ['Présences', false],
              ['Paramètres', false]
            ] as [string, boolean][]
          ).map(([label, active]) => (
            <div
              key={label}
              className={`text-xs px-2.5 py-1.5 rounded-md font-medium ${
                active ? 'bg-[#1a5c38] text-white' : 'text-zinc-500'
              }`}
            >
              {label}
            </div>
          ))}

          {/* Bas sidebar */}
          <div className="mt-auto border-t border-zinc-800 pt-3 space-y-1">
            <p className="text-xs text-white font-semibold truncate px-1">
              Église de la Grâce
            </p>
            <span className="inline-block text-[9px] px-1.5 py-0.5 rounded bg-[#3d2e00] text-[#c9a227] font-semibold">
              Réseau d'Églises
            </span>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="flex-1 p-4 bg-black overflow-hidden">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-white">Membres</p>
            <div className="px-2.5 py-1 bg-[#1a5c38] text-white text-[10px] font-semibold rounded-md">
              + Ajouter un membre
            </div>
          </div>

          {/* Cartes stats */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            {(
              [
                ['247', 'Membres actifs', 'border-[#1a5c38]'],
                ['12', "Familles d'impact", 'border-blue-800'],
                ['23', "Présents auj'hui", 'border-[#c9a227]'],
                ['4', 'Nouveaux ce mois', 'border-zinc-600']
              ] as [string, string, string][]
            ).map(([val, label, border]) => (
              <div
                key={label}
                className={`bg-zinc-900 rounded-lg p-2 border border-zinc-800 border-l-2 ${border}`}
              >
                <p className="text-sm font-bold text-white leading-none">{val}</p>
                <p className="text-[9px] text-zinc-500 mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Tableau membres */}
          <div className="bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
            <div className="grid grid-cols-4 px-3 py-1.5 bg-zinc-800/60 border-b border-zinc-800">
              {['Nom complet', 'Famille', 'Statut', 'Présence'].map((h) => (
                <p
                  key={h}
                  className="text-[9px] uppercase text-zinc-500 font-semibold tracking-wide"
                >
                  {h}
                </p>
              ))}
            </div>
            {membres.map((m, i) => (
              <div
                key={m.nom}
                className={`grid grid-cols-4 px-3 py-2 items-center ${
                  i < membres.length - 1 ? 'border-b border-zinc-800/60' : ''
                }`}
              >
                <p className="text-[11px] text-zinc-200 font-medium">{m.nom}</p>
                <p className="text-[10px] text-zinc-500 truncate">{m.famille}</p>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded-full w-fit font-semibold ${BADGE[m.statut]}`}
                >
                  {m.statut}
                </span>
                {m.present ? (
                  <span className="text-[9px] text-green-400 font-medium">✓ Présent</span>
                ) : (
                  <span className="text-[9px] text-zinc-600">—</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section Hero ─────────────────────────────────────────────────────────────

function HeroSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="relative bg-black overflow-hidden">
      {/* Halo vert en arrière-plan */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[#1a5c38] opacity-[0.08] blur-[140px] rounded-full" />
        <div className="absolute top-40 right-[-100px] w-[400px] h-[400px] bg-[#c9a227] opacity-[0.04] blur-[100px] rounded-full" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 sm:pt-28 sm:pb-16">
        <div className="text-center max-w-3xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0d3320] border border-[#1a5c38]/60 text-[#4caf7d] text-sm font-medium mb-8">
            <span>🌍</span>
            Conçu pour les églises d'Afrique
          </div>

          {/* Titre principal */}
          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-tight tracking-tight">
            Gérez vos familles d'impact{' '}
            <span className="text-[#c9a227]">avec clarté</span>
          </h1>

          {/* Sous-titre */}
          <p className="mt-6 text-lg sm:text-xl text-zinc-400 leading-relaxed">
            FamilleTrack aide les pasteurs et bergers à suivre chaque âme de
            leur congrégation — présences, accompagnement spirituel et suivi
            pastoral, tout en un seul tableau de bord.
          </p>

          {/* Boutons CTA */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={isLoggedIn ? '/dashboard' : '/signin/signup'}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#1a5c38] text-white hover:bg-[#246b44] font-semibold text-base transition-all shadow-lg shadow-[#1a5c38]/25 hover:shadow-[#1a5c38]/40 hover:-translate-y-0.5"
            >
              {isLoggedIn ? 'Accéder au dashboard' : 'Commencer gratuitement'}
              <ArrowRight size={18} />
            </Link>
            <a
              href="#tarifs"
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 font-medium text-base transition-all"
            >
              Voir les tarifs
              <ChevronRight size={16} />
            </a>
          </div>

          {/* Reassurances */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-zinc-600">
            <span>✓ Sans carte bancaire</span>
            <span>✓ Données hébergées en Europe</span>
            <span>✓ Support en français</span>
          </div>
        </div>

        {/* Mockup */}
        <div className="relative mt-16">
          {/* Fondu en bas pour le rendu naturel */}
          <div
            aria-hidden
            className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none z-10"
          />
          <DashboardMockup />
        </div>
      </div>
    </section>
  );
}

// ─── Section Problème ─────────────────────────────────────────────────────────

function ProblemSection() {
  const problemes = [
    {
      icon: FileSpreadsheet,
      titre: 'Fichiers Excel perdus',
      desc: "Des heures de travail s'évaporent. Vos données membres sont éparpillées dans des classeurs introuvables ou obsolètes.",
      color: 'text-red-400',
      bg: 'bg-red-900/20 border-red-900/40'
    },
    {
      icon: EyeOff,
      titre: 'Pas de visibilité sur les absences',
      desc: "Impossible de savoir qui manque à l'appel chaque dimanche sans recompter manuellement à la main.",
      color: 'text-orange-400',
      bg: 'bg-orange-900/20 border-orange-900/40'
    },
    {
      icon: AlertTriangle,
      titre: 'Suivi pastoral difficile',
      desc: "Vos bergers manquent d'outils pour accompagner et tracer l'évolution spirituelle de chaque membre.",
      color: 'text-yellow-400',
      bg: 'bg-yellow-900/20 border-yellow-900/40'
    }
  ];

  return (
    <section className="bg-black py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-3">
            Le problème
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Le suivi pastoral ne devrait pas être une corvée
          </h2>
          <p className="mt-4 text-zinc-400 text-lg">
            La plupart des églises gèrent encore leurs membres avec des outils
            inadaptés. Résultat : des âmes se perdent dans les failles
            administratives.
          </p>
        </div>

        {/* Cartes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {problemes.map(({ icon: Icon, titre, desc, color, bg }) => (
            <div
              key={titre}
              className={`rounded-2xl border p-6 ${bg} flex flex-col gap-4`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center bg-black/30 ${color}`}
              >
                <Icon size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white mb-2">{titre}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Section Solution ─────────────────────────────────────────────────────────

function SolutionSection() {
  const features = [
    {
      icon: BarChart3,
      titre: 'Tableau de bord en temps réel',
      desc: "Suivez les présences et l'activité de chaque famille d'impact depuis une interface claire et intuitive."
    },
    {
      icon: CalendarCheck,
      titre: 'Suivi individuel de chaque membre',
      desc: 'Historique de présences, statut spirituel, notes pastorales — tout en un seul endroit, accessible en un clic.'
    },
    {
      icon: Users,
      titre: "Coordination des bergers facilitée",
      desc: "Chaque berger gère sa famille d'impact de façon autonome. L'administrateur supervise l'ensemble de la congrégation."
    }
  ];

  return (
    <section className="bg-zinc-950 py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold text-[#c9a227] uppercase tracking-widest mb-3">
            La solution
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Un outil construit pour les bergers africains
          </h2>
          <p className="mt-4 text-zinc-400 text-lg">
            FamilleTrack centralise tout ce dont vous avez besoin pour un suivi
            pastoral efficace, sans complexité inutile.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, titre, desc }) => (
            <div
              key={titre}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-[#1a5c38]/60 transition-colors group"
            >
              <div className="w-11 h-11 rounded-xl bg-[#0d3320] border border-[#1a5c38]/40 flex items-center justify-center mb-4 group-hover:border-[#1a5c38] transition-colors">
                <Icon size={20} className="text-[#4caf7d]" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">{titre}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* CTA intermédiaire */}
        <div className="mt-14 text-center">
          <Link
            href="/signin/signup"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#1a5c38] text-white hover:bg-[#246b44] font-semibold text-sm transition-all shadow-lg shadow-[#1a5c38]/20"
          >
            Essayer gratuitement
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── Section Témoignage ───────────────────────────────────────────────────────

function TestimonialSection() {
  return (
    <section className="bg-zinc-950 py-24 border-t border-zinc-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-10">
          Ce que disent nos pasteurs
        </p>

        <div className="relative bg-zinc-900 border border-zinc-800 rounded-3xl px-8 sm:px-14 py-12">
          {/* Guillemet décoratif */}
          <div
            aria-hidden
            className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#1a5c38] flex items-center justify-center text-white text-2xl font-serif leading-none shadow-lg"
          >
            "
          </div>

          {/* Étoiles */}
          <div className="flex items-center justify-center gap-1 mb-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <svg
                key={i}
                className="w-5 h-5 text-[#c9a227] fill-[#c9a227]"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>

          {/* Citation */}
          <blockquote className="text-xl sm:text-2xl text-white font-medium leading-relaxed">
            "FamilleTrack a transformé notre façon de gérer les familles
            d'impact. Avant, je passais des heures sur Excel chaque semaine.
            Maintenant, en quelques clics, je sais exactement qui était présent
            et qui a besoin d'un appel pastoral. C'est un vrai outil de berger."
          </blockquote>

          {/* Auteur */}
          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1a5c38] to-[#0d3320] border-2 border-[#c9a227]/40 flex items-center justify-center text-white font-bold text-lg">
              EN
            </div>
            <div>
              <p className="font-semibold text-white">Pasteur Emmanuel Nganga</p>
              <p className="text-sm text-zinc-500">
                Église Évangélique de Brazzaville · Congo
              </p>
            </div>
          </div>
        </div>

        {/* CTA final */}
        <div className="mt-12">
          <p className="text-zinc-500 mb-5 text-sm">
            Rejoignez des centaines d'églises qui font confiance à FamilleTrack
          </p>
          <Link
            href="/signin/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#c9a227] text-black font-bold text-base hover:bg-[#e0b92e] transition-all shadow-lg shadow-[#c9a227]/20 hover:-translate-y-0.5"
          >
            Commencer gratuitement
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── Section Pricing (wrapper) ────────────────────────────────────────────────

function PricingSectionHeader() {
  return (
    <div className="text-center max-w-2xl mx-auto pt-24 px-4 pb-0">
      <p className="text-sm font-semibold text-[#c9a227] uppercase tracking-widest mb-3">
        Tarifs
      </p>
      <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
        Des formules adaptées à chaque église
      </h2>
      <p className="mt-4 text-zinc-400 text-lg">
        Commencez sans risque. Passez au plan supérieur quand votre
        congrégation grandit.
      </p>
    </div>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default async function LandingPage() {
  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyClient = supabase as any;
  const [user, products, subscription] = await Promise.all([
    getUser(anyClient),
    getProducts(anyClient),
    getSubscription(anyClient)
  ]);

  return (
    <div className="bg-black">
      <HeroSection isLoggedIn={!!user} />
      <ProblemSection />
      <SolutionSection />

      {/* Section Pricing */}
      <section id="tarifs" className="bg-black">
        <PricingSectionHeader />
        <Pricing
          user={user}
          products={products ?? []}
          subscription={subscription}
        />
      </section>

      <TestimonialSection />
    </div>
  );
}

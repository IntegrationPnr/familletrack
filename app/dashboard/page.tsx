import { createClient } from '@/utils/supabase/server';
import {
  Users,
  FolderHeart,
  CalendarCheck,
  TrendingUp,
  UserPlus
} from 'lucide-react';

// ─── Carte stat ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
  accent
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-start gap-4">
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accent ?? 'bg-zinc-800'}`}
      >
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white leading-none">{value}</p>
        <p className="text-sm text-zinc-400 mt-1">{label}</p>
        {sub && <p className="text-xs text-zinc-500 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;

  // Chargement parallèle des stats
  const today = new Date().toISOString().split('T')[0];
  const debutMois = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1
  )
    .toISOString()
    .split('T')[0];

  const [
    { count: totalMembres },
    { data: famillesData },
    { count: presentsAujourdhui },
    { count: nouveauxCeMois }
  ] = await Promise.all([
    db.from('membres').select('*', { count: 'exact', head: true }).eq('actif', true),
    db.from('membres').select('famille_impact').eq('actif', true).not('famille_impact', 'is', null),
    db.from('membres').select('*', { count: 'exact', head: true }).eq('derniere_presence', today),
    db
      .from('membres')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', debutMois)
      .eq('actif', true)
  ]);

  // Familles uniques
  const familles = new Set<string>(
    (famillesData ?? []).map((m: { famille_impact: string }) => m.famille_impact)
  );

  // Membres récents (5 derniers)
  const { data: membresRecents } = await db
    .from('membres')
    .select('id, nom, prenom, famille_impact, statut, created_at')
    .eq('actif', true)
    .order('created_at', { ascending: false })
    .limit(5);

  // Présences récentes (5 dernières)
  const { data: presencesRecentes } = await db
    .from('membres')
    .select('id, nom, prenom, famille_impact, derniere_presence')
    .eq('actif', true)
    .not('derniere_presence', 'is', null)
    .order('derniere_presence', { ascending: false })
    .limit(5);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Vue d'ensemble</h1>
        <p className="text-zinc-400 mt-1 text-sm">
          {new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })}
        </p>
      </div>

      {/* Cartes stat */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Membres actifs"
          value={totalMembres ?? 0}
          icon={Users}
          accent="bg-[#1a5c38]"
        />
        <StatCard
          label="Familles d'impact"
          value={familles.size}
          icon={FolderHeart}
          accent="bg-[#0d2e52]"
        />
        <StatCard
          label="Présents aujourd'hui"
          value={presentsAujourdhui ?? 0}
          icon={CalendarCheck}
          accent="bg-[#3d2e00]"
          sub="Marqués présents"
        />
        <StatCard
          label="Nouveaux ce mois"
          value={nouveauxCeMois ?? 0}
          icon={UserPlus}
          accent="bg-zinc-700"
        />
      </div>

      {/* Tableaux côte à côte */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Membres récents */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp size={15} className="text-zinc-400" />
              Derniers membres ajoutés
            </h2>
          </div>
          {(membresRecents ?? []).length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-8">
              Aucun membre pour le moment.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-800">
              {(membresRecents ?? []).map(
                (m: {
                  id: string;
                  nom: string;
                  prenom: string;
                  famille_impact: string | null;
                  statut: string;
                  created_at: string;
                }) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">
                        {m.prenom} {m.nom}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {m.famille_impact ?? '—'}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-400">
                      {new Date(m.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </li>
                )
              )}
            </ul>
          )}
        </div>

        {/* Présences récentes */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CalendarCheck size={15} className="text-zinc-400" />
              Présences récentes
            </h2>
          </div>
          {(presencesRecentes ?? []).length === 0 ? (
            <p className="text-zinc-500 text-sm text-center py-8">
              Aucune présence enregistrée.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-800">
              {(presencesRecentes ?? []).map(
                (m: {
                  id: string;
                  nom: string;
                  prenom: string;
                  famille_impact: string | null;
                  derniere_presence: string;
                }) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between px-5 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">
                        {m.prenom} {m.nom}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {m.famille_impact ?? '—'}
                      </p>
                    </div>
                    <span className="text-xs text-[#4caf7d] font-medium">
                      {new Date(m.derniere_presence + 'T00:00:00').toLocaleDateString(
                        'fr-FR',
                        { day: '2-digit', month: 'short' }
                      )}
                    </span>
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

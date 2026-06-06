import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { FolderHeart, Users, UserCheck, ChevronRight } from 'lucide-react';

type MembreRow = {
  id: string;
  nom: string;
  prenom: string;
  statut: string;
  famille_impact: string | null;
  derniere_presence: string | null;
};

type FamilleStats = {
  nom: string;
  membres: MembreRow[];
  totalMembres: number;
  totalPresentsAujourdhui: number;
};

export default async function FamillesPage() {
  const supabase = createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('membres')
    .select('id, nom, prenom, statut, famille_impact, derniere_presence')
    .eq('actif', true)
    .order('nom', { ascending: true });

  if (error) console.error('Erreur familles:', error.message);

  const membres: MembreRow[] = data ?? [];
  const today = new Date().toISOString().split('T')[0];

  // Grouper par famille d'impact
  const famillesMap = new Map<string, MembreRow[]>();
  const sansFamille: MembreRow[] = [];

  membres.forEach((m) => {
    if (!m.famille_impact) {
      sansFamille.push(m);
    } else {
      if (!famillesMap.has(m.famille_impact)) famillesMap.set(m.famille_impact, []);
      famillesMap.get(m.famille_impact)!.push(m);
    }
  });

  const familles: FamilleStats[] = Array.from(famillesMap.entries())
    .sort(([a], [b]) => a.localeCompare(b, 'fr'))
    .map(([nom, membres]) => ({
      nom,
      membres,
      totalMembres: membres.length,
      totalPresentsAujourdhui: membres.filter((m) => m.derniere_presence === today).length
    }));

  const STATUT_COLORS: Record<string, string> = {
    Visiteur: 'bg-zinc-700 text-zinc-300',
    Membre: 'bg-blue-900 text-blue-200',
    Disciple: 'bg-[#0d3320] text-green-300',
    Coordinateur: 'bg-[#3d2e00] text-[#c9a227]'
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Familles d'impact</h1>
          <p className="text-zinc-400 mt-1 text-sm">
            {familles.length} famille{familles.length !== 1 ? 's' : ''} —{' '}
            {membres.length} membre{membres.length !== 1 ? 's' : ''} au total
          </p>
        </div>
        <Link
          href="/dashboard/membres"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors text-sm font-medium"
        >
          <Users size={15} />
          Gérer les membres
        </Link>
      </div>

      {familles.length === 0 && sansFamille.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-zinc-500">
          <FolderHeart size={48} className="mb-4 opacity-20" />
          <p className="text-base font-medium">Aucune famille d'impact créée</p>
          <p className="text-sm mt-1">
            Assignez une famille à vos membres depuis{' '}
            <Link href="/dashboard/membres" className="text-[#c9a227] underline">
              la liste des membres
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {familles.map((famille) => (
            <div
              key={famille.nom}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
            >
              {/* En-tête de la famille */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0d3320] border border-[#1a5c38] flex items-center justify-center">
                    <FolderHeart size={16} className="text-[#4caf7d]" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">{famille.nom}</h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {famille.totalMembres} membre{famille.totalMembres !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {famille.totalPresentsAujourdhui > 0 && (
                    <span className="flex items-center gap-1.5 text-xs text-green-400 font-medium">
                      <UserCheck size={13} />
                      {famille.totalPresentsAujourdhui} présent
                      {famille.totalPresentsAujourdhui !== 1 ? 's' : ''} aujourd'hui
                    </span>
                  )}
                  <ChevronRight size={16} className="text-zinc-600" />
                </div>
              </div>

              {/* Liste des membres */}
              <div className="divide-y divide-zinc-800/50">
                {famille.membres.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between px-5 py-2.5 hover:bg-zinc-800/30 transition-colors"
                  >
                    <p className="text-sm text-zinc-200">
                      {m.prenom} {m.nom}
                    </p>
                    <div className="flex items-center gap-3">
                      {m.derniere_presence === today && (
                        <span className="text-xs text-green-400">✓ Présent</span>
                      )}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          STATUT_COLORS[m.statut] ?? STATUT_COLORS.Visiteur
                        }`}
                      >
                        {m.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Membres sans famille */}
          {sansFamille.length > 0 && (
            <div className="bg-zinc-900 border border-dashed border-zinc-700 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-800/50">
                <h2 className="text-sm font-semibold text-zinc-500">
                  Sans famille d'impact ({sansFamille.length})
                </h2>
              </div>
              <div className="divide-y divide-zinc-800/50">
                {sansFamille.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between px-5 py-2.5"
                  >
                    <p className="text-sm text-zinc-400">
                      {m.prenom} {m.nom}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        STATUT_COLORS[m.statut] ?? STATUT_COLORS.Visiteur
                      }`}
                    >
                      {m.statut}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

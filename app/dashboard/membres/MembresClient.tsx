'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle,
  Pencil,
  Plus,
  Search,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { ajouterMembre, marquerPresent, modifierMembre } from './actions';

// ─── Types ───────────────────────────────────────────────────────────────────

export type Statut = 'Visiteur' | 'Membre' | 'Disciple' | 'Coordinateur';

export type Membre = {
  id: string;
  created_at: string;
  nom: string;
  prenom: string;
  telephone: string | null;
  email: string | null;
  date_naissance: string | null;
  famille_impact: string | null;
  statut: Statut;
  berger_id: string | null;
  derniere_presence: string | null;
  notes: string | null;
  actif: boolean;
};

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUTS: Statut[] = ['Visiteur', 'Membre', 'Disciple', 'Coordinateur'];

const STATUT_BADGE: Record<Statut, { bg: string; text: string }> = {
  Visiteur: { bg: 'bg-zinc-700', text: 'text-zinc-300' },
  Membre: { bg: 'bg-blue-900', text: 'text-blue-200' },
  Disciple: { bg: 'bg-[#0d3320]', text: 'text-green-300' },
  Coordinateur: { bg: 'bg-[#3d2e00]', text: 'text-[#c9a227]' }
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr: string | null) {
  if (!dateStr) return '—';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function isToday(dateStr: string | null) {
  if (!dateStr) return false;
  return dateStr === new Date().toISOString().split('T')[0];
}

// ─── Badge Statut ─────────────────────────────────────────────────────────────

function BadgeStatut({ statut }: { statut: Statut }) {
  const s = STATUT_BADGE[statut] ?? STATUT_BADGE.Visiteur;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}
    >
      {statut}
    </span>
  );
}

// ─── Champ de formulaire ──────────────────────────────────────────────────────

function Field({
  label,
  name,
  type = 'text',
  required,
  defaultValue,
  placeholder
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm text-zinc-300 font-medium">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ''}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-md bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#c9a227] focus:border-transparent text-sm"
      />
    </div>
  );
}

// ─── Modal Formulaire ─────────────────────────────────────────────────────────

type ModalMode = 'add' | 'edit';

function MembreModal({
  mode,
  membre,
  onClose
}: {
  mode: ModalMode;
  membre: Membre | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const titre = mode === 'add' ? 'Ajouter un membre' : 'Modifier le membre';

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        if (mode === 'add') {
          await ajouterMembre(formData);
        } else if (membre) {
          await modifierMembre(membre.id, formData);
        }
        router.refresh();
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* En-tête */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-700">
          <h2 className="text-lg font-semibold text-white">{titre}</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition-colors rounded-md p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Nom"
              name="nom"
              required
              defaultValue={membre?.nom}
              placeholder="Dupont"
            />
            <Field
              label="Prénom"
              name="prenom"
              required
              defaultValue={membre?.prenom}
              placeholder="Marie"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Téléphone"
              name="telephone"
              type="tel"
              defaultValue={membre?.telephone ?? ''}
              placeholder="+242 06 000 0000"
            />
            <Field
              label="E-mail"
              name="email"
              type="email"
              defaultValue={membre?.email ?? ''}
              placeholder="marie@exemple.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Date de naissance"
              name="date_naissance"
              type="date"
              defaultValue={membre?.date_naissance ?? ''}
            />
            <Field
              label="Famille d'impact"
              name="famille_impact"
              defaultValue={membre?.famille_impact ?? ''}
              placeholder="Famille Lumière"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="statut" className="text-sm text-zinc-300 font-medium">
              Statut
            </label>
            <select
              id="statut"
              name="statut"
              defaultValue={membre?.statut ?? 'Visiteur'}
              className="w-full px-3 py-2 rounded-md bg-zinc-800 border border-zinc-700 text-white focus:outline-none focus:ring-2 focus:ring-[#c9a227] text-sm"
            >
              {STATUTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="notes" className="text-sm text-zinc-300 font-medium">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={membre?.notes ?? ''}
              placeholder="Informations complémentaires..."
              className="w-full px-3 py-2 rounded-md bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#c9a227] text-sm resize-none"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-900/30 border border-red-800 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-md border border-zinc-600 text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 text-sm rounded-md bg-[#1a5c38] text-white hover:bg-[#246b44] disabled:opacity-60 transition-colors font-medium flex items-center gap-2"
            >
              {isPending && (
                <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {mode === 'add' ? 'Ajouter' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Ligne du tableau ─────────────────────────────────────────────────────────

function MembreRow({
  membre,
  onEdit
}: {
  membre: Membre;
  onEdit: (m: Membre) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const presentAujourdhui = isToday(membre.derniere_presence);

  const handlePresent = () => {
    startTransition(async () => {
      await marquerPresent(membre.id);
      router.refresh();
    });
  };

  return (
    <tr className="border-t border-zinc-800 hover:bg-zinc-800/50 transition-colors">
      <td className="px-4 py-3">
        <div className="font-medium text-white">
          {membre.prenom} {membre.nom}
        </div>
        {membre.email && (
          <div className="text-xs text-zinc-500 mt-0.5">{membre.email}</div>
        )}
      </td>
      <td className="px-4 py-3 text-zinc-300 text-sm">
        {membre.telephone ?? '—'}
      </td>
      <td className="px-4 py-3">
        {membre.famille_impact ? (
          <span className="text-sm text-zinc-200">{membre.famille_impact}</span>
        ) : (
          <span className="text-zinc-600 text-sm">—</span>
        )}
      </td>
      <td className="px-4 py-3">
        <BadgeStatut statut={membre.statut} />
      </td>
      <td className="px-4 py-3 text-sm">
        {presentAujourdhui ? (
          <span className="flex items-center gap-1.5 text-green-400 font-medium">
            <CheckCircle size={14} />
            Aujourd'hui
          </span>
        ) : (
          <span className="text-zinc-400">{formatDate(membre.derniere_presence)}</span>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePresent}
            disabled={isPending || presentAujourdhui}
            title="Marquer présent aujourd'hui"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#0d3320] text-green-300 hover:bg-[#1a5c38] disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isPending ? (
              <span className="inline-block w-3 h-3 border-2 border-green-300/30 border-t-green-300 rounded-full animate-spin" />
            ) : (
              <UserCheck size={13} />
            )}
            Présent
          </button>
          <button
            onClick={() => onEdit(membre)}
            title="Modifier"
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          >
            <Pencil size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────

export default function MembresClient({
  membres,
  userId: _userId
}: {
  membres: Membre[];
  userId: string;
}) {
  const [search, setSearch] = useState('');
  const [familleFilter, setFamilleFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMembre, setSelectedMembre] = useState<Membre | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('add');

  // Familles uniques pour le filtre
  const familles = useMemo(() => {
    const set = new Set<string>();
    membres.forEach((m) => {
      if (m.famille_impact) set.add(m.famille_impact);
    });
    return Array.from(set).sort();
  }, [membres]);

  // Filtrage
  const membresFiltres = useMemo(() => {
    const q = search.toLowerCase().trim();
    return membres.filter((m) => {
      const matchSearch =
        !q ||
        m.nom.toLowerCase().includes(q) ||
        m.prenom.toLowerCase().includes(q) ||
        (m.telephone ?? '').toLowerCase().includes(q);
      const matchFamille =
        !familleFilter || m.famille_impact === familleFilter;
      return matchSearch && matchFamille;
    });
  }, [membres, search, familleFilter]);

  const openAdd = () => {
    setSelectedMembre(null);
    setModalMode('add');
    setIsModalOpen(true);
  };

  const openEdit = (membre: Membre) => {
    setSelectedMembre(membre);
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedMembre(null);
  };

  // Compteurs par statut
  const stats = useMemo(() => {
    const counts: Record<string, number> = {
      total: membres.length,
      Visiteur: 0,
      Membre: 0,
      Disciple: 0,
      Coordinateur: 0
    };
    membres.forEach((m) => counts[m.statut]++);
    return counts;
  }, [membres]);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Membres</h1>
            <p className="text-zinc-400 mt-1 text-sm">
              Gérez les membres de vos familles d'impact
            </p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1a5c38] text-white hover:bg-[#246b44] transition-colors font-medium text-sm shadow-lg"
          >
            <Plus size={18} />
            Ajouter un membre
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'border-zinc-600' },
            { label: 'Membres', value: stats.Membre, color: 'border-blue-700' },
            { label: 'Disciples', value: stats.Disciple, color: 'border-[#1a5c38]' },
            { label: 'Coordinateurs', value: stats.Coordinateur, color: 'border-[#c9a227]' }
          ].map((s) => (
            <div
              key={s.label}
              className={`bg-zinc-900 rounded-lg p-4 border-l-4 ${s.color} border border-zinc-800`}
            >
              <p className="text-zinc-400 text-xs uppercase font-semibold tracking-wide">
                {s.label}
              </p>
              <p className="text-3xl font-bold text-white mt-1">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Barre recherche + filtre */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou téléphone…"
              className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#c9a227] text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="sm:w-56">
            <select
              value={familleFilter}
              onChange={(e) => setFamilleFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white focus:outline-none focus:ring-2 focus:ring-[#c9a227] text-sm"
            >
              <option value="">Toutes les familles</option>
              {familles.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tableau */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
          {membresFiltres.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
              <Users size={40} className="mb-3 opacity-30" />
              <p className="text-base font-medium">Aucun membre trouvé</p>
              <p className="text-sm mt-1">
                {search || familleFilter
                  ? 'Essayez de modifier vos filtres.'
                  : "Cliquez sur « Ajouter un membre » pour commencer."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-800/60 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    <th className="px-4 py-3">Nom complet</th>
                    <th className="px-4 py-3">Téléphone</th>
                    <th className="px-4 py-3">Famille d'impact</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Dernière présence</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {membresFiltres.map((membre) => (
                    <MembreRow
                      key={membre.id}
                      membre={membre}
                      onEdit={openEdit}
                    />
                  ))}
                </tbody>
              </table>
              <div className="px-4 py-3 border-t border-zinc-800 text-xs text-zinc-500">
                {membresFiltres.length} membre{membresFiltres.length !== 1 ? 's' : ''} affiché
                {membresFiltres.length !== membres.length && ` sur ${membres.length}`}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <MembreModal
          mode={modalMode}
          membre={selectedMembre}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

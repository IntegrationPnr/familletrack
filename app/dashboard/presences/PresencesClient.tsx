'use client';

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type MembrePresence = {
  id: string;
  nom: string;
  prenom: string;
  famille_impact: string | null;
  derniere_presence: string | null; // "YYYY-MM-DD"
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const JOURS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MOIS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

function isoDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildCalendarDays(year: number, month: number) {
  // Premier jour du mois (0=dim → converti en lundi=0)
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Cellules vides avant + jours du mois
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];
  // Compléter jusqu'au multiple de 7
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

// ─── Composant ───────────────────────────────────────────────────────────────

export default function PresencesClient({ membres }: { membres: MembrePresence[] }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Index des présences par date
  const presenceByDate = useMemo(() => {
    const map = new Map<string, MembrePresence[]>();
    membres.forEach((m) => {
      if (m.derniere_presence) {
        if (!map.has(m.derniere_presence)) map.set(m.derniere_presence, []);
        map.get(m.derniere_presence)!.push(m);
      }
    });
    return map;
  }, [membres]);

  const calendarDays = useMemo(() => buildCalendarDays(year, month), [year, month]);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDay(null);
  };

  const todayStr = today.toISOString().split('T')[0];
  const selectedMembres = selectedDay ? (presenceByDate.get(selectedDay) ?? []) : [];

  // Total du mois
  const totalMois = useMemo(() => {
    let count = 0;
    presenceByDate.forEach((membres, date) => {
      const [y, m] = date.split('-').map(Number);
      if (y === year && m - 1 === month) count += membres.length;
    });
    return count;
  }, [presenceByDate, year, month]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Présences</h1>
        <p className="text-zinc-400 mt-1 text-sm">
          Calendrier des dernières présences enregistrées
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendrier */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          {/* Navigation mois */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="text-center">
              <p className="text-base font-semibold text-white">
                {MOIS_FR[month]} {year}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {totalMois} présence{totalMois !== 1 ? 's' : ''} ce mois
              </p>
            </div>
            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Grille */}
          <div className="p-4">
            {/* Jours de la semaine */}
            <div className="grid grid-cols-7 mb-2">
              {JOURS_FR.map((j) => (
                <div
                  key={j}
                  className="text-center text-xs font-semibold text-zinc-500 uppercase tracking-wide py-1"
                >
                  {j}
                </div>
              ))}
            </div>

            {/* Cases */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} />;
                }

                const dateStr = isoDate(year, month, day);
                const presences = presenceByDate.get(dateStr);
                const count = presences?.length ?? 0;
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDay;
                const isFuture = dateStr > todayStr;

                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                    disabled={isFuture}
                    className={`
                      relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm font-medium transition-all
                      ${isSelected ? 'bg-[#1a5c38] text-white ring-2 ring-[#c9a227] ring-offset-1 ring-offset-zinc-900' : ''}
                      ${!isSelected && count > 0 ? 'bg-[#0d3320] text-green-300 hover:bg-[#1a5c38] hover:text-white cursor-pointer' : ''}
                      ${!isSelected && count === 0 && !isFuture ? 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 cursor-pointer' : ''}
                      ${isFuture ? 'text-zinc-700 cursor-default' : ''}
                      ${isToday && !isSelected ? 'ring-1 ring-[#c9a227]' : ''}
                    `}
                  >
                    <span className="leading-none">{day}</span>
                    {count > 0 && (
                      <span
                        className={`mt-0.5 text-[9px] font-bold leading-none ${isSelected ? 'text-green-200' : 'text-green-400'}`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Légende */}
          <div className="px-5 py-3 border-t border-zinc-800 flex items-center gap-5 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#0d3320] border border-[#1a5c38]" />
              Présences enregistrées
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border border-[#c9a227]" />
              Aujourd'hui
            </span>
          </div>
        </div>

        {/* Panneau détail */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          {selectedDay ? (
            <>
              <div className="px-4 py-4 border-b border-zinc-800">
                <p className="text-sm font-semibold text-white">
                  {new Date(selectedDay + 'T00:00:00').toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {selectedMembres.length} présence{selectedMembres.length !== 1 ? 's' : ''}
                </p>
              </div>
              {selectedMembres.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-zinc-600">
                  <Users size={28} className="mb-2 opacity-30" />
                  <p className="text-sm">Aucun membre ce jour</p>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-800 max-h-[400px] overflow-y-auto">
                  {selectedMembres.map((m) => (
                    <li key={m.id} className="px-4 py-3">
                      <p className="text-sm font-medium text-white">
                        {m.prenom} {m.nom}
                      </p>
                      {m.famille_impact && (
                        <p className="text-xs text-zinc-500 mt-0.5">{m.famille_impact}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[200px] py-10 text-zinc-600 px-4 text-center">
              <CalendarIcon />
              <p className="text-sm mt-3">Sélectionnez un jour pour voir les membres présents</p>
            </div>
          )}
        </div>
      </div>

      {/* Résumé des membres sans présence */}
      <div className="mt-6 bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">
          Membres sans présence enregistrée (
          {membres.filter((m) => !m.derniere_presence).length})
        </h3>
        {membres.filter((m) => !m.derniere_presence).length === 0 ? (
          <p className="text-xs text-green-400">✓ Tous les membres ont au moins une présence enregistrée.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {membres
              .filter((m) => !m.derniere_presence)
              .map((m) => (
                <span
                  key={m.id}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-400 text-xs"
                >
                  {m.prenom} {m.nom}
                </span>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

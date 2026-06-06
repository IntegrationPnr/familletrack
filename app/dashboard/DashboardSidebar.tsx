'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FolderHeart,
  CalendarDays,
  Settings,
  Building2
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface SidebarProps {
  nomEglise: string | null;
  planNom: string | null;
  planStatut: string | null;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    href: '/dashboard',
    label: "Vue d'ensemble",
    icon: LayoutDashboard,
    exact: true
  },
  {
    href: '/dashboard/membres',
    label: 'Membres',
    icon: Users,
    exact: false
  },
  {
    href: '/dashboard/familles',
    label: "Familles d'impact",
    icon: FolderHeart,
    exact: false
  },
  {
    href: '/dashboard/presences',
    label: 'Présences',
    icon: CalendarDays,
    exact: false
  },
  {
    href: '/dashboard/parametres',
    label: 'Paramètres',
    icon: Settings,
    exact: false
  }
];

// ─── Badge plan ──────────────────────────────────────────────────────────────

function PlanBadge({ nom, statut }: { nom: string; statut: string | null }) {
  const isActif = statut === 'active' || statut === 'trialing';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${
        isActif
          ? 'bg-[#3d2e00] text-[#c9a227]'
          : 'bg-zinc-700 text-zinc-400'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isActif ? 'bg-[#c9a227]' : 'bg-zinc-500'}`}
      />
      {nom}
    </span>
  );
}

// ─── Composant ───────────────────────────────────────────────────────────────

export default function DashboardSidebar({
  nomEglise,
  planNom,
  planStatut
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col overflow-y-auto">
      {/* Navigation principale */}
      <nav className="flex-1 px-3 py-5 space-y-0.5">
        <p className="px-3 mb-3 text-[10px] uppercase tracking-widest font-semibold text-zinc-500">
          Navigation
        </p>
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(href + '/');

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-100 ${
                isActive
                  ? 'bg-[#1a5c38] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Icon
                size={16}
                className={isActive ? 'text-white' : 'text-zinc-500'}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bas : infos église + plan */}
      <div className="px-3 py-4 border-t border-zinc-800 space-y-3">
        <div className="flex items-start gap-2.5 px-1">
          <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#0d3320] border border-[#1a5c38] flex items-center justify-center shrink-0">
            <Building2 size={15} className="text-[#4caf7d]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate leading-tight">
              {nomEglise || 'Mon église'}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Compte administrateur</p>
            {planNom ? (
              <div className="mt-1.5">
                <PlanBadge nom={planNom} statut={planStatut} />
              </div>
            ) : (
              <div className="mt-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-zinc-800 text-zinc-500">
                  Sans abonnement
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

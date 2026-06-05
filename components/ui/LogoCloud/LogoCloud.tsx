export default function LogoCloud() {
  return (
    <div className="mt-24 text-center">
      <p className="text-xs uppercase text-[#c9a227] text-center font-bold tracking-[0.3em] mb-10">
        Conçu pour les églises d'Afrique
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
        <div className="flex flex-col items-center p-4 rounded-lg bg-zinc-800 border border-zinc-700">
          <span className="text-3xl mb-2">⛪</span>
          <span className="text-white font-semibold text-sm">Églises locales</span>
          <span className="text-zinc-400 text-xs mt-1">Gestion simplifiée</span>
        </div>
        <div className="flex flex-col items-center p-4 rounded-lg bg-zinc-800 border border-[#c9a227]">
          <span className="text-3xl mb-2">🌍</span>
          <span className="text-white font-semibold text-sm">Réseaux d'églises</span>
          <span className="text-zinc-400 text-xs mt-1">Multi-campus</span>
        </div>
        <div className="flex flex-col items-center p-4 rounded-lg bg-zinc-800 border border-zinc-700">
          <span className="text-3xl mb-2">🙏</span>
          <span className="text-white font-semibold text-sm">Familles d'impact</span>
          <span className="text-zinc-400 text-xs mt-1">Suivi pastoral</span>
        </div>
      </div>
    </div>
  );
}

import { Briefcase, CirclePlus, Search } from "lucide-react";

export default function ProjectHeader({
  searchTerm,
  setSearchTerm,
  onAddClick,
}) {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200 shrink-0">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600 shadow-sm">
          <Briefcase size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Mes Événements</h1>
          <p className="text-gray-500 text-sm">
            Gérez vos événements et chantiers
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Rechercher..."
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-shadow bg-white text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          onClick={onAddClick}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-lg transition-all shadow-sm active:scale-95 whitespace-nowrap cursor-pointer"
        >
          <CirclePlus size={20} />
          <span>Nouvel événement</span>
        </button>
      </div>
    </div>
  );
}

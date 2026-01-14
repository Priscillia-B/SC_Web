import { useRef, useEffect } from "react";
import { Filter, X, ChevronDown, Check, Layers } from "lucide-react";
import { ICONS } from "../../utils/constant";

export default function MapFilter({
  equipments,
  filterEquipmentIds,
  setFilterEquipmentIds,
  filteredMeasuresCount,
  isFilterOpen,
  setIsFilterOpen,
}) {
  const filterRef = useRef(null);

  useEffect(() => {
    // Cliquer en dehors pour fermer le dropdown du filtre
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setIsFilterOpen]);

  const toggleFilter = (id) => {
    setFilterEquipmentIds((prev) => {
      const strId = String(id);
      if (prev.includes(strId)) {
        return prev.filter((p) => p !== strId);
      } else {
        return [...prev, strId];
      }
    });
  };

  return (
    <div className="flex flex-col gap-3 p-4 border-b border-gray-100 bg-white relative z-50">
      <div className="flex items-center justify-between gap-2 min-h-[32px]">
        <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 min-w-0 flex-1">
          <span className="truncate">Mesures de sécurité</span>

          <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-sm shrink-0">
            {filteredMeasuresCount || 0}
          </span>
        </h2>

        {filterEquipmentIds.length > 0 && (
          <button
            onClick={() => setFilterEquipmentIds([])}
            className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 px-2 py-1 rounded-md flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <X size={14} strokeWidth={3} /> Réinitialiser
          </button>
        )}
      </div>

      {/* Système de Filtre : Custom Dropdown */}
      <div className="relative px-1 pb-2" ref={filterRef}>
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className={`
            w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-all outline-none shadow-sm cursor-pointer
            ${
              filterEquipmentIds.length > 0 || isFilterOpen
                ? "bg-white border-blue-400 text-blue-800 ring-4 ring-blue-500/10 shadow-md"
                : "bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-white"
            }
          `}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <Filter
              size={16}
              className={
                filterEquipmentIds.length > 0
                  ? "text-blue-600"
                  : "text-gray-400"
              }
            />
            <span className="truncate">
              {filterEquipmentIds.length === 0
                ? "Filtrer les mesures par type d'équipement"
                : filterEquipmentIds.length === 1
                ? (() => {
                    if (filterEquipmentIds[0] === "null")
                      return "Sans équipement";
                    const eq = equipments?.find(
                      (e) => String(e.id) === filterEquipmentIds[0]
                    );
                    const len =
                      eq?.length && eq.length > 0 ? eq.length / 1000 + "m" : "";
                    return eq
                      ? len
                        ? `${eq.name} - ${len}`
                        : eq.name
                      : "Sélection";
                  })()
                : `${filterEquipmentIds.length} équipements sélectionnés`}
            </span>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform duration-200 ${
              isFilterOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown Menu */}
        {isFilterOpen && (
          <div className="absolute top-full left-1 right-1 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 p-1.5 flex flex-col gap-1">
              <button
                onClick={() => {
                  setFilterEquipmentIds([]);
                  // On peut fermer si on clique sur tout voir
                  setIsFilterOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-left w-full transition-all cursor-pointer border shadow-sm
                  ${
                    filterEquipmentIds.length === 0
                      ? "bg-blue-50 text-blue-700 font-bold border-blue-200 shadow-sm"
                      : "bg-white text-gray-800 font-bold border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                  }`}
              >
                <div
                  className={`w-5 h-5 flex items-center justify-center rounded-full ${
                    filterEquipmentIds.length === 0
                      ? "bg-blue-100 text-blue-600"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {filterEquipmentIds.length === 0 ? (
                    <Check size={14} strokeWidth={3} />
                  ) : (
                    <Layers size={14} />
                  )}
                </div>
                <span className="uppercase tracking-wide text-xs">
                  Tout voir
                </span>
              </button>

              <div className="h-px bg-gray-100 my-1 mx-2" />

              {/* Sans équipement */}
              <button
                onClick={() => toggleFilter("null")}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left w-full transition-all group cursor-pointer
                  ${
                    filterEquipmentIds.includes("null")
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
              >
                <div className="relative w-8 h-8 shrink-0 bg-gray-100 rounded-md p-1 border border-gray-200 group-hover:border-gray-300 transition-all">
                  <img
                    src={ICONS["Default"]}
                    alt=""
                    className={`w-full h-full object-contain transition-opacity duration-200 ${
                      filterEquipmentIds.includes("null")
                        ? "opacity-20"
                        : "opacity-100"
                    }`}
                  />
                  {filterEquipmentIds.includes("null") && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Check
                        size={16}
                        className="text-blue-600 drop-shadow-sm scale-110"
                      />
                    </div>
                  )}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-semibold text-xs uppercase tracking-tight">
                    Sans équipement
                  </span>
                </div>
              </button>

              {equipments?.map((eq) => {
                const displayLength = eq.length ? eq.length / 1000 + "m" : null;
                const isSelected = filterEquipmentIds.includes(String(eq.id));
                const iconUrl = ICONS[eq.name] || ICONS["Custom"];

                return (
                  <button
                    key={eq.id}
                    onClick={() => toggleFilter(eq.id)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left w-full transition-all group cursor-pointer
                    ${
                      isSelected
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <div className="relative w-8 h-8 shrink-0 bg-gray-100 rounded-md p-1 border border-gray-200 group-hover:border-gray-300 transition-all">
                      <img
                        src={iconUrl}
                        alt=""
                        className={`w-full h-full object-contain transition-opacity duration-200 ${
                          isSelected ? "opacity-20" : "opacity-100"
                        }`}
                      />
                      {isSelected && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Check
                            size={16}
                            className="text-blue-600 drop-shadow-sm scale-110"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col leading-tight">
                      <span className="font-semibold text-xs">{eq.name}</span>
                      {displayLength && (
                        <span className="text-[10px] text-gray-500">
                          {displayLength}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

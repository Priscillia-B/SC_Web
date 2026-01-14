import { useState } from "react";
import {
  Info,
  ChevronUp,
  ChevronDown,
  MousePointerClick,
  AlertTriangle,
  Users,
} from "lucide-react";
import { ViewMode } from "gantt-task-react";

export default function TimelineLegend({ tasks, viewMode, weekRange }) {
  const [isInfoOpen, setIsInfoOpen] = useState(true);

  const hasOrangeWarning = tasks.length > 0;
  const hasBlueInfo = viewMode === ViewMode.Hour;
  const showInfoPanel = hasOrangeWarning || hasBlueInfo;

  if (!showInfoPanel) return null;

  return (
    <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl shadow-sm mb-4 transition-all overflow-hidden backdrop-blur-sm">
      <button
        onClick={() => setIsInfoOpen(!isInfoOpen)}
        className="w-full flex items-center justify-between p-3.5 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer text-left border-b border-indigo-200"
      >
        <div className="flex items-center gap-2.5 text-indigo-950 font-bold text-sm">
          <Info size={20} className="text-indigo-600" />
          <span>Informations & Légende</span>
        </div>
        {isInfoOpen ? (
          <ChevronUp size={20} className="text-indigo-400" />
        ) : (
          <ChevronDown size={20} className="text-indigo-400" />
        )}
      </button>

      {isInfoOpen && (
        <div className="p-4 flex flex-col gap-3 bg-white/50 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3 bg-emerald-100 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-lg text-sm">
            <MousePointerClick
              className="shrink-0 text-emerald-700"
              size={20}
            />
            <p>
              <strong>Interaction :</strong> Cliquez (1 clic) sur une barre du
              planning ou sur le nom d'un point dans la liste de gauche pour{" "}
              <span className="font-bold decoration-emerald-500 decoration-2">
                modifier les informations
              </span>{" "}
              du point à sécuriser.
            </p>
          </div>

          {hasOrangeWarning && (
            <div className="flex items-center gap-3 bg-amber-100 border border-amber-200 text-amber-900 px-4 py-3 rounded-lg text-sm">
              <AlertTriangle className="shrink-0 text-amber-700" size={18} />
              <p>
                <strong>Dates par défaut :</strong> Les éléments affichés en{" "}
                <span className="font-bold">orange</span> n'ont pas de date
                d'installation ou de désinstallation renseignée. La date de
                l'événement est utilisée à la place.
              </p>
            </div>
          )}
          {hasOrangeWarning && (
            <div className="flex items-center gap-3 bg-red-100 border border-red-200 text-red-900 px-4 py-3 rounded-lg text-sm">
              <Users className="shrink-0 text-red-700" size={18} />
              <p>
                <strong>Équipes manquantes : </strong>
                Il manque une équipe d'installation ou de désinstallation assignées à certains points à
                sécuriser. Veuillez vérifier les mesures affichées en{" "}
                <span className="font-bold text-red-900">rouge</span> et assigner les
                équipes nécessaires.
              </p>
            </div>
          )}
          {hasBlueInfo && (
            <div className="flex items-center gap-3 bg-blue-100 border border-blue-200 text-blue-900 px-4 py-3 rounded-lg text-sm">
              <Info className="shrink-0 text-blue-700" size={18} />
              <p>
                <strong>Précision :</strong> La vue "Heure" se concentre
                uniquement sur la semaine du{" "}
                <span className="font-semibold">{weekRange.start}</span> au{" "}
                <span className="font-semibold">{weekRange.end}</span>. Utilisez
                les flèches ci-dessus pour naviguer.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

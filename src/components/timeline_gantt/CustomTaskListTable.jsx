import { AlertTriangle, Users } from "lucide-react";
import { createContext, useContext } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const TimelineContext = createContext({
  onTaskClick: () => {},
});

export default function CustomTaskListTable({
  rowHeight,
  rowWidth,
  tasks,
  fontFamily,
  fontSize,
}) {
  const { onTaskClick } = useContext(TimelineContext);

  const formatDate = (date) => {
    if (!date) return null;
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      className="border-r border-slate-200 bg-white"
      style={{ fontFamily, fontSize, width: rowWidth }}
    >
      {tasks.map((t) => {
        const displayStart = t.originalStart || t.start;
        const displayEnd = t.originalEnd || t.end;
        const startString = t.isMissingStart ? "\\" : formatDate(displayStart);
        const endString = t.isMissingEnd ? "\\" : formatDate(displayEnd);

        let rowBgClass = "";
        if (t.isMissingTeam) {
            rowBgClass = "bg-red-50";
        } else if (t.isMissingStart || t.isMissingEnd) {
            rowBgClass = "bg-amber-50/40"; 
        }

        const titleHoverClass = "group-hover:text-blue-600";

        const startColorClass = t.isMissingStart
          ? "text-amber-600 group-hover:text-blue-600" 
          : "text-slate-600 group-hover:text-blue-600"; 
        
        const endColorClass = t.isMissingEnd
          ? "text-amber-600 group-hover:text-blue-600"
          : "text-slate-600 group-hover:text-blue-600";

        return (
          <div
            className={`flex items-center border-b border-slate-100 hover:bg-slate-50 transition-colors group cursor-pointer ${rowBgClass}`}
            style={{ height: rowHeight }}
            key={t.id}
            title={t.measureTitle}
            onClick={() => onTaskClick(t)}
          >
            <div
              className={`flex-1 px-4 truncate border-r border-slate-100 text-[15px] font-medium text-slate-700 ${titleHoverClass} transition-colors flex items-center gap-2`}
            >
              {(t.isMissingStart || t.isMissingEnd) && (
                <AlertTriangle size={14} className="text-amber-600 shrink-0" />
              )}
              {t.isMissingTeam && (
                <Users
                  size={14}
                  className="text-red-500 shrink-0"
                  title={
                    t.missingInstallTeam && t.missingUninstallTeam
                      ? "Aucune équipe associée"
                      : t.missingInstallTeam
                      ? "Équipe d'installation manquante"
                      : "Équipe de retrait manquante"
                  }
                />
              )}
              <span className="truncate">{t.measureTitle}</span>
            </div>

            <div
              className={`w-[100px] flex justify-center items-center text-xs shrink-0 tabular-nums font-medium transition-colors ${startColorClass}`}
            >
              {startString}
            </div>

            <div
              className={`w-[100px] flex justify-center items-center text-xs shrink-0 tabular-nums font-medium transition-colors ${endColorClass}`}
            >
              {endString}
            </div>
          </div>
        );
      })}
    </div>
  );
}



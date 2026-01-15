import {
  PlayCircle,
  StopCircle,
  Wrench,
  AlertTriangle,
  CalendarClock,
  Box,
} from "lucide-react";

// Helper to format the time difference between two dates into a readable string
const formatDuration = (start, end) => {
  const diffMs = end.getTime() - start.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) return `${diffMins} min`;
  if (diffHours < 24) {
    const remainingMins = diffMins % 60;
    return remainingMins > 0
      ? `${diffHours}h ${remainingMins}min`
      : `${diffHours}h`;
  }
  return `${diffDays} jour${diffDays > 1 ? "s" : ""}`;
};

// eslint-disable-next-line no-unused-vars
const DateRow = ({ label, date, icon: Icon, colorClass, isMissing }) => (
  <div className="flex justify-between items-center w-full">
    <div className={`flex items-center gap-2 ${colorClass}`}>
      <Icon size={14} />
      <span className="text-slate-500">{label}</span>
    </div>
    <div
      className={`font-mono text-right ${
        isMissing ? "text-amber-600 font-bold" : "text-slate-700"
      }`}
    >
      {date.toLocaleDateString("fr-FR")}
    </div>
  </div>
);

export default function CustomTooltip({ task, fontFamily, fontSize }) {
  const durationStr = formatDuration(task.start, task.end);
  const isMissingDate = task.isMissingStart || task.isMissingEnd;
  const isMissingTeam = task.isMissingTeam;

  // Message pour les dates
  const getDateWarningMessage = () => {
    if (task.isMissingStart && task.isMissingEnd) return "Dates manquantes";
    if (task.isMissingStart) return "Date de début manquante";
    if (task.isMissingEnd) return "Date de fin manquante";
    return null;
  };
  const dateMsg = getDateWarningMessage();

  // Message pour les équipes
  const getTeamWarningMessage = () => {
    if (task.missingInstallTeam && task.missingUninstallTeam)
      return "Équipes manquantes";
    if (task.missingInstallTeam) return "Équipe d'installation manquante";
    if (task.missingUninstallTeam) return "Équipe de retrait manquante";
    return null;
  };
  const teamMsg = getTeamWarningMessage();

  return (
    <div
      className="bg-white p-3 rounded-lg shadow-xl border border-slate-200 w-64 flex flex-col gap-2"
      style={{ fontFamily, fontSize }}
    >
      <div>
        <h3 className="text-sm font-bold text-slate-800 leading-tight">
          {task.measureTitle}
        </h3>
        <div className="flex items-center gap-1.5 text-blue-600 mt-1">
          <Wrench size={12} />
          <span className="text-xs font-semibold truncate">
            {task.name} 
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 text-xs border-t border-slate-100 pt-2 mt-1">
        {isMissingDate && dateMsg && (
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 rounded px-2 py-1 mb-0.5 text-amber-700 w-full">
            <AlertTriangle size={12} className="shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wide truncate">
              {dateMsg}
            </span>
          </div>
        )}
        {isMissingTeam && teamMsg && (
          <div className="flex items-center gap-1.5 bg-red-50 border border-red-100 rounded px-2 py-1 mb-0.5 text-red-700 w-full">
            <AlertTriangle size={12} className="shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wide truncate">
              {teamMsg}
            </span>
          </div>
        )}

        <DateRow
          label="Début"
          date={task.start}
          icon={PlayCircle}
          colorClass="text-emerald-600"
          isMissing={task.isMissingStart}
        />

        <DateRow
          label="Fin"
          date={task.end}
          icon={StopCircle}
          colorClass="text-rose-500"
          isMissing={task.isMissingEnd}
        />

        {/* Duration Footer */}
        <div className="flex justify-between items-center pt-2 mt-1 border-t border-slate-50 text-slate-400">
          <div className="flex items-center gap-2">
            <CalendarClock size={14} />
            <span>Durée</span>
          </div>
          <span className="font-medium text-slate-600">{durationStr}</span>
        </div>
      </div>
    </div>
  );
}

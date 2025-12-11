import TimelineCard from "./TimelineCard";

export default function TimelineColumn({
  title,
  list,
  icon: Icon,
  type,
  onEdit,
}) {
  const isPose = type === "pose";

  const theme = isPose
    ? {
        headerBg: "bg-green-100",
        titleColor: "text-green-800",
        badgeBg: "bg-green-600 text-white",
      }
    : {
        headerBg: "bg-red-100",
        titleColor: "text-red-800",
        badgeBg: "bg-red-600 text-white",
      };

  return (
    <div className="flex flex-col h-full min-h-0 bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div
        className={`${theme.headerBg} p-3 flex items-center justify-between border-b border-gray-200 shrink-0`}
      >
        <div className="flex items-center gap-2">
          <Icon size={20} className={theme.titleColor} />
          <h2 className={`font-bold text-lg ${theme.titleColor}`}>{title}</h2>
        </div>
        <span
          className={`${theme.badgeBg} text-xs font-bold px-2.5 py-1 rounded-full`}
        >
          {list.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 bg-gray-50/50 space-y-3">
        {list.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 italic">
            <span>Aucun points à sécuriser.</span>
          </div>
        ) : (
          list.map((measure, index) => (
            <TimelineCard
              key={`${type}-${index}`}
              measure={measure}
              teamName={
                isPose ? measure.installTeamName : measure.uninstallTeamName
              }
              date={isPose ? measure.installDate : measure.uninstallDate}
              type={type}
              onEdit={onEdit}
            />
          ))
        )}
      </div>
    </div>
  );
}

import { CalendarClock, Box, Pencil, Hammer, Users } from "lucide-react"; // Import Hammer

export default function TimelineCard({
  measure,
  teamName,
  date,
  type,
  onEdit,
}) {
  const isPose = type === "pose";
  const theme = isPose
    ? {
        bgBadge: "bg-green-50",
        textBadge: "text-green-700",
        borderBadge: "border-green-100",
        iconColor: "text-green-600",
        cardBorder: "border-green-200",
        cardHoverBorder: "hover:border-green-300",
      }
    : {
        bgBadge: "bg-red-50",
        textBadge: "text-red-700",
        borderBadge: "border-red-100",
        iconColor: "text-red-600",
        cardBorder: "border-red-200",
        cardHoverBorder: "hover:border-red-300",
      };

  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    const dateStr = new Date(dateString).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
    return dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
  };

  return (
    <div
      className={`
        relative bg-white p-4 rounded-lg shadow-sm 
        border ${theme.cardBorder} ${theme.cardHoverBorder} 
        transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md
        flex flex-col gap-3 group cursor-default
      `}
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex items-center gap-2 px-2.5 py-1 rounded-md border ${theme.borderBadge} ${theme.bgBadge}`}
        >
          <CalendarClock size={14} className={theme.iconColor} />
          <span className={`text-xs font-bold ${theme.textBadge}`}>
            {formatDate(date)}
          </span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(measure.id, measure.id);
          }}
          className="p-1.5 text-gray-400 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-colors opacity-60 group-hover:opacity-100 cursor-pointer"
          title="Modifier ce point"
        >
          <Pencil size={14} />
        </button>
      </div>
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          {measure.title && (
            <h3 className="font-bold text-gray-900 text-lg leading-tight tracking-tight">
              {measure.title}
            </h3>
          )}
          <div className="flex items-center gap-1.5 text-gray-500">
            <Hammer size={12} className="opacity-50" />
            <span
              className={`${
                measure.title
                  ? "text-sm font-medium"
                  : "text-base font-bold text-gray-800"
              }`}
              title={measure.equipmentName}
            >
              {measure.equipmentName}
            </span>
          </div>
        </div>
        <div className="flex items-end gap-2">
          <div className="flex flex-col gap-1">
            <span
              className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md text-xs font-bold border border-gray-200"
              title={teamName}
            >
              <Users size={14} className="text-gray-500" />
              {teamName}
            </span>
          </div>
          {measure.equipmentCount > 0 && (
            <span className="flex items-center gap-1.5 bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md text-xs font-bold border border-gray-200">
              <Box size={14} className="text-gray-500" />
              {measure.equipmentCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

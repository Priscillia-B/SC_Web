import { Calendar, ChevronRight, FolderOpen } from "lucide-react";

export default function ProjectItem({ project, onClick }) {
  const getProjectStatus = (beginsAt, endsAt) => {
    const now = new Date();
    const start = new Date(beginsAt);
    const end = new Date(endsAt);

    if (now < start) {
      return {
        status: "À Venir",
        theme: {
          icon: "text-amber-500",
          bg: "bg-amber-50",
          text: "text-amber-700",
          border: "border-amber-200",
          hoverBorder: "hover:border-amber-400", 
          hoverText: "group-hover:text-amber-600",
        },
      };
    }
    if (now >= start && now <= end) {
      return {
        status: "Actif",
        theme: {
          icon: "text-blue-500",
          bg: "bg-blue-50",
          text: "text-blue-700",
          border: "border-blue-200",
          hoverBorder: "hover:border-blue-400", 
          hoverText: "group-hover:text-blue-600", 
        },
      };
    }
    return {
      status: "Terminé",
      theme: {
        icon: "text-green-500",
        bg: "bg-green-50",
        text: "text-green-700",
        border: "border-green-200",
        hoverBorder: "hover:border-green-400",
        hoverText: "group-hover:text-green-600", 
      },
    };
  };

  const projectStatus = getProjectStatus(project.beginsAt, project.endsAt);
  const theme = projectStatus.theme;

  // Formatage de la date localisé
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      data-testid={`project-card-${project.name}`}
      onClick={() => onClick(project.id)}
      className={`group bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md ${theme.hoverBorder} transition-all duration-200 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div
          className={`bg-gray-100 p-2.5 rounded-lg text-gray-500 group-hover:bg-blue-50 ${theme.hoverText} transition-colors hidden sm:block`}
        >
          <FolderOpen size={20} />
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
              <h2
                className={`text-lg font-bold text-gray-800 truncate ${theme.hoverText} transition-colors`}
              >
                {project.name}
              </h2>
              <div
                className={`flex items-center gap-1.5 text-xs ${theme.text} ${theme.bg} px-2 py-1 rounded border ${theme.border} w-fit`}
              >
                <Calendar size={12} className={theme.icon} />
                <span className="whitespace-nowrap font-medium">
                  {projectStatus.status} : {formatDate(project.beginsAt)} -{" "}
                  {formatDate(project.endsAt)}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
              {project.description || "Aucune description pour cet événement."}
            </p>
          </div>
        </div>
      </div>
      <div
        className={`hidden sm:flex text-gray-300 ${theme.hoverText} transition-colors pl-4 border-l border-gray-100 h-10 items-center`}
      >
        <ChevronRight size={24} />
      </div>
    </div>
  );
}

import { Mail, Pencil, Trash2 } from "lucide-react";

export default function MemberCard({ member, onEdit, onDelete }) {
  const getAvatarData = (fname, lname) => {
    const name = fname || "";
    const colors = [
      "bg-blue-100 text-blue-700",
      "bg-emerald-100 text-emerald-700",
      "bg-amber-100 text-amber-700",
      "bg-purple-100 text-purple-700",
      "bg-rose-100 text-rose-700",
      "bg-indigo-100 text-indigo-700",
      "bg-cyan-100 text-cyan-700",
      "bg-pink-100 text-pink-700",
    ];
    const index = name.length % colors.length;
    const initials = `${fname?.charAt(0) || ""}${lname?.charAt(0) || ""}`;

    return { colorClass: colors[index], initials };
  };

  const { colorClass, initials } = getAvatarData(
    member.firstname,
    member.lastname
  );

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4 w-full">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-sm shrink-0 uppercase border border-white/50 ${colorClass}`}
        >
          {initials}
        </div>

        <div className="flex flex-col min-w-0">
          <h2 className="text-lg font-bold text-gray-800 leading-tight truncate">
            {member.firstname}{" "}
            <span className="uppercase">{member.lastname}</span>
          </h2>
          <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-1 group-hover:text-blue-600 transition-colors">
            <Mail size={14} className="shrink-0" />
            <span className="truncate">{member.email}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0 sm:border-l sm:border-gray-100 sm:pl-4 shrink-0">
        <button
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 hover:border-blue-300 hover:text-blue-600 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer"
          onClick={onEdit}
          title="Modifier"
        >
          <Pencil size={16} />
          <span className="sm:hidden">Modifier</span>
        </button>

        <button
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 hover:border-red-300 hover:text-red-600 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer"
          onClick={onDelete}
          title="Supprimer"
        >
          <Trash2 size={16} />
          <span className="sm:hidden">Supprimer</span>
        </button>
      </div>
    </div>
  );
}

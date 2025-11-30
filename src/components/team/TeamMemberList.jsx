import { UserPlus, X } from "lucide-react";

export default function TeamMemberList({
  members,
  availablePeople,
  onAddMember,
  onRemoveMember,
  loading,
}) {
  // Filtrer les gens qui ne sont pas encore dans l'équipe
  const peopleNotInTeam = availablePeople.filter(
    (p) => !members.some((m) => m.id === p.id)
  );

  return (
    <div>
      {/* Barre d'ajout */}
      <div className="flex items-center gap-3 mb-4">
        <UserPlus className="text-indigo-600" size={20} />
        <select
          className="flex-1 p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer bg-white"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) {
              onAddMember(e.target.value);
              e.target.value = ""; // Reset select
            }
          }}
        >
          <option value="" disabled>
            {peopleNotInTeam.length === 0
              ? "Aucun membre disponible"
              : "Ajouter un membre"}
          </option>
          {peopleNotInTeam.map((p) => (
            <option key={p.id} value={p.id}>
              {p.firstname} {p.lastname} ({p.email})
            </option>
          ))}
        </select>
      </div>

      {/* Titre Liste */}
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        Membres ({members.length})
      </h3>

      {/* Liste */}
      {loading ? (
        <p className="text-sm text-gray-500 italic">Chargement...</p>
      ) : members.length === 0 ? (
        <p className="text-sm text-gray-500 italic">
          Aucun membre dans cette équipe.
        </p>
      ) : (
        <ul className="space-y-2 max-h-56 overflow-y-auto pr-2">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex justify-between items-center p-3 bg-gray-50 rounded-lg shadow-sm border border-gray-100"
            >
              <div>
                <p className="font-medium text-gray-800">
                  {m.firstname} {m.lastname}
                </p>
                <p className="text-xs text-gray-500">{m.email}</p>
              </div>
              <button
                onClick={() => onRemoveMember(m.id, `${m.firstname} ${m.lastname}`)}
                className="p-2 rounded-lg text-red-500 hover:bg-red-100 transition cursor-pointer"
                title="Retirer"
              >
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
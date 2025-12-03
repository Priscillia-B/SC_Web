import { Trash2 } from "lucide-react";
import { update_team } from "../../api/teamsApi.js";
import EditableField from "./EditableField.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";

export default function TeamHeader({ team, allTeams, onUpdate, onDelete }) {
  const handleSaveNumber = async (newNumber) => {
    const numberVal = parseInt(newNumber, 10);
    if (isNaN(numberVal) || numberVal <= 0) {
      errorPopUp("Le numéro doit être positif.");
      return false;
    }

    // Vérif doublon
    if (allTeams.some((t) => t.id !== team.id && t.number === numberVal)) {
      errorPopUp(`Le numéro #${numberVal} est déjà pris.`);
      return false;
    }

    try {
      await update_team(team.id, { number: numberVal });
      onUpdate({ ...team, number: numberVal });
      notify("Numéro mis à jour !");
      return true;
    } catch {
      errorPopUp(`Erreur lors de la mise à jour du numéro d'équipe.`);
      return false;
    }
  };

  const handleSaveName = async (newName) => {
    if (!newName.trim()) {
      errorPopUp("Le nom ne peut pas être vide.");
      return false;
    }
    try {
      await update_team(team.id, { teamName: newName });
      onUpdate({ ...team, name: newName });
      notify("Nom mis à jour !");
      return true;
    } catch {
      errorPopUp(`Erreur lors de la mise à jour du nom d'équipe.`);
      return false;
    }
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-4">
        {/* Édition Numéro */}
        <EditableField
          value={team.number}
          onSave={handleSaveNumber}
          type="number"
          label="#"
        />

        <span className="text-2xl font-light text-gray-300">|</span>

        {/* Édition Nom */}
        <EditableField value={team.name} onSave={handleSaveName} type="text" />
      </div>

      <button
        onClick={() => onDelete(team.id)}
        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition cursor-pointer"
      >
        <Trash2 size={20} />
      </button>
    </div>
  );
}

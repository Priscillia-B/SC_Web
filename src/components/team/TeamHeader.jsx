import { Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { update_team } from "../../api.js";
import EditableField from "./EditableField.jsx";

export default function TeamHeader({ team, allTeams, onUpdate, onDelete }) {
  
  const handleSaveNumber = async (newNumber) => {
    const numberVal = parseInt(newNumber, 10);
    if (isNaN(numberVal) || numberVal <= 0) {
      Swal.fire("Erreur", "Le numéro doit être positif.", "error");
      return false;
    }
    
    // Vérif doublon
    if (allTeams.some((t) => t.id !== team.id && t.number === numberVal)) {
      Swal.fire("Erreur", `Le numéro #${numberVal} est déjà pris.`, "error");
      return false;
    }

    try {
      await update_team(team.id, { number: numberVal });
      onUpdate({ ...team, number: numberVal });
      Swal.fire({
        icon: "success",
        title: "Numéro mis à jour",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });
      return true;
    } catch (err) {
      Swal.fire("Erreur", err.message, "error");
      return false;
    }
  };

  const handleSaveName = async (newName) => {
    if (!newName.trim()) {
      Swal.fire("Erreur", "Le nom ne peut pas être vide.", "error");
      return false;
    }
    try {
      await update_team(team.id, { teamName: newName });
      onUpdate({ ...team, name: newName });
       Swal.fire({
        icon: "success",
        title: "Nom mis à jour",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });
      return true;
    } catch (err) {
      Swal.fire("Erreur", err.message, "error");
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
        <EditableField
          value={team.name}
          onSave={handleSaveName}
          type="text"
        />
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
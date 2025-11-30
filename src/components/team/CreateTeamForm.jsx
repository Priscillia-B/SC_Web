import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

export default function CreateTeamForm({ onUpdate }) {
  const [teamNumber, setTeamNumber] = useState("");
  const [teamName, setTeamName] = useState("");
  const MySwal = withReactContent(Swal);

  useEffect(() => {
    // Mettre à jour les données du parent
    onUpdate({ number: teamNumber, name: teamName });

    // Activer/désactiver le bouton de confirmation
    const confirmBtn = MySwal.getConfirmButton();
    if (confirmBtn) {
      confirmBtn.disabled = !teamNumber || !teamName;
    }
  }, [teamNumber, teamName, onUpdate]);

  return (
    <div className="space-y-4 p-4">
      <div>
        <label className="block text-left font-bold">Numéro d'équipe</label>
        <input
          type="number"
          min="1"
          value={teamNumber}
          onChange={(e) => setTeamNumber(e.target.value)}
          placeholder="Numéro d'équipe (ex: 1)"
          className="swal2-input block border border-gray-300 rounded-md"
          autoFocus
        />
      </div>
      <div>
        <label className="block text-left font-bold">Nom de l'équipe</label>
        <input
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="Nom de l'équipe"
          className="swal2-input block border border-gray-300 rounded-md"
        />
      </div>
    </div>
  );
}

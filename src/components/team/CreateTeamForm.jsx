import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { get_next_team_number } from "../../api/teamsApi";

export default function CreateTeamForm({ onUpdate, projectId }) {
  const [teamNumber, setTeamNumber] = useState("");
  const [teamName, setTeamName] = useState("");
  const MySwal = withReactContent(Swal);

  useEffect(() => {
    const fetchNextNumber = async () => {
      if (projectId) {
        try {
          const result = await get_next_team_number(projectId);
          let nextNum = result;
          if (typeof result === "object" && result !== null) {
            nextNum =
              result.number || result.nextNumber || result.value || result.data;
          }

          if (nextNum) {
            setTeamNumber(String(nextNum));
          }
        } catch (error) {
          console.error("Erreur récupération numéro équipe:", error);
        }
      }
    };
    fetchNextNumber();
  }, [projectId]);

  useEffect(() => {
    onUpdate({ number: teamNumber, name: teamName });

    // Activer/désactiver le bouton de confirmation
    const confirmBtn = MySwal.getConfirmButton();
    if (confirmBtn) {
      confirmBtn.disabled = !teamNumber || !teamName;
    }
  }, [teamNumber, teamName, onUpdate]);

  return (
    <div className="flex flex-col gap-5 p-2 text-left">
      {/* Champ Numéro d'équipe */}
      <div>
        <label
          htmlFor="teamNumber"
          className="block font-semibold text-gray-700 mb-1"
        >
          Numéro d'équipe <span className="text-red-500">*</span>
        </label>
        <input
          id="teamNumber"
          type="number"
          min="1"
          value={teamNumber}
          onChange={(e) => setTeamNumber(e.target.value)}
          placeholder="Ex: 1"
          className="swal2-input w-full! m-0! focus:ring-2 focus:ring-blue-500/50"
        />
      </div>

      {/* Champ Nom de l'équipe */}
      <div>
        <label
          htmlFor="teamName"
          className="block font-semibold text-gray-700 mb-1"
        >
          Nom de l'équipe <span className="text-red-500">*</span>
        </label>
        <input
          id="teamName"
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="Ex: L'équipe de strasbourg-nord"
          className="swal2-input w-full! m-0! focus:ring-2 focus:ring-blue-500/50"
          autoFocus
        />
      </div>
    </div>
  );
}

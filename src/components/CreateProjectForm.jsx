import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

export default function CreateProjectForm({ onUpdate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [beginsAt, setBeginsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  
  const MySwal = withReactContent(Swal);

  useEffect(() => {
    // Mettre à jour les données du parent
    onUpdate({ name, description, beginsAt, endsAt });

    const confirmBtn = MySwal.getConfirmButton();
    if (confirmBtn) {
      confirmBtn.disabled = !name || !beginsAt || !endsAt;
    }
  }, [name, description, beginsAt, endsAt, onUpdate]);

  return (
    <div className="flex flex-col gap-5 p-2 text-left">
      {/* Champ Nom */}
      <div>
        <label className="block font-semibold text-gray-700 mb-1">
          Nom du projet <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Marché de Noël 2025"
          className="swal2-input !w-full !m-0 focus:ring-2 focus:ring-blue-500/50"
          autoFocus
        />
      </div>

      {/* Grille Dates */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Date de début <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            value={beginsAt}
            onChange={(e) => setBeginsAt(e.target.value)}
            // !px-2 réduit le padding interne, !text-sm réduit la police pour que l'heure rentre
            className="swal2-input w-full! m-0! px-2! text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Date de fin <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="swal2-input w-full! m-0! px-2! text-sm"
          />
        </div>
      </div>

      {/* Champ Description */}
      <div>
        <label className="block font-semibold text-gray-700 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Détails du projet (optionnel)..."
          className="swal2-textarea w-full! m-0! h-24! resize-none text-sm"
        />
      </div>
    </div>
  );
}
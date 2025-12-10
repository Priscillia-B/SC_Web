import { useState, useEffect, useRef } from "react";
import { baseUrl } from "../../../apiUrl.js";
import ImageItem from "./ImageItem.jsx";
import { CircleQuestionMark, Plus } from "lucide-react";
import { formatDateForInput } from "../../utils/conversion.js";
import { get_projects_by_id } from "../../api/projectsApi.js";

export default function MeasureEditForm({
  projectId,
  initialData,
  equipments,
  existingImages = [],
  onFormChange,
}) {
  const [equipmentId, setEquipmentId] = useState(initialData.equipmentId || "");

  const [equipmentCount, setEquipmentCount] = useState(
    initialData.equipmentCount ?? 0
  );

  const [title, setTitle] = useState(initialData.title || "");
  const [comment, setComment] = useState(initialData.comment || "");
  const [newImages, setNewImages] = useState([]);
  const [deletedImageIds, setDeletedImageIds] = useState([]);

  const [installDate, setInstallDate] = useState(
    formatDateForInput(initialData.installDate)
  );
  const [uninstallDate, setUninstallDate] = useState(
    formatDateForInput(initialData.uninstallDate)
  );

  const [teams, setTeams] = useState([]);

  const [installTeamId, setinstallTeamId] = useState(initialData.installTeamId);
  const [uninstallTeamId, setUninstallTeamId] = useState(
    initialData.uninstallTeamId
  );

  const fileInputRef = useRef(null);

  useEffect(() => {
    const loadTeams = async () => {
      try {
        const projectData = await get_projects_by_id(projectId);
        setTeams(projectData.teams || []);
      } catch (error) {
        console.error("Error loading teams:", error);
      }
    };

    loadTeams();
  }, [projectId]);

  // Synchronisation avec le parent
  useEffect(() => {
    onFormChange({
      equipmentId,
      equipmentCount: parseInt(equipmentCount, 10) || 0,
      title,
      comment,
      newImages,
      deletedImageIds,
      installDate,
      uninstallDate,
      installTeamId,
      uninstallTeamId,
    });
  }, [
    equipmentId,
    equipmentCount,
    title,
    comment,
    newImages,
    deletedImageIds,
    installDate,
    uninstallDate,
    onFormChange,
    installTeamId,
    uninstallTeamId,
  ]);

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setNewImages((prev) => [...prev, ...Array.from(files)]);
    }
  };

  const handleTriggerUpload = () => {
    if (fileInputRef.current) {
      // On reset la valeur avant d'ouvrir la fenêtre
      // Cela garantit que l'événement "onChange" se déclenchera même si on reprend le même fichier
      // et cela nettoie l'état interne de l'input.
      fileInputRef.current.value = null;
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col gap-5 text-left">
      <div>
        <label className="font-semibold text-gray-700">
          Nom <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Place des halles"
          className="swal2-input w-full! m-0! mt-1! px-2! text-base!"
        />
      </div>
      <div className="flex gap-3 w-full">
        <div className="w-2/3">
          <label className="font-semibold text-gray-700">
            Type d'équipement
          </label>
          <select
            value={equipmentId}
            onChange={(e) => setEquipmentId(e.target.value)}
            className="swal2-select w-full! m-0! mt-1! text-base! h-10! border border-gray-300 rounded"
          >
            <option value="">-- Choisir un équipement --</option>
            {equipments.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-1/3">
          <label className="font-semibold text-gray-700">Quantité</label>
          <input
            type="number"
            min="0"
            value={equipmentCount}
            onChange={(e) => {
              const val = e.target.value;
              setEquipmentCount(val);
            }}
            onFocus={(e) => e.target.value === "0" && setEquipmentCount("")}
            onBlur={(e) => e.target.value === "" && setEquipmentCount(0)}
            className="swal2-input w-full! m-0! mt-1! px-2! text-base!"
          />
        </div>
      </div>

      {/* Dates */}
      <div className="flex gap-3 w-full">
        <div className="flex-1">
          <label className="font-semibold text-gray-700">A installer</label>
          <input
            id="install-date-input"
            type="datetime-local"
            value={installDate}
            onChange={(e) => setInstallDate(e.target.value)}
            className="swal2-input w-full! m-0! mt-1! px-2! text-sm!"
          />
        </div>
        <div className="flex-1">
          <label className="font-semibold text-gray-700">A retirer</label>
          <input
            id="uninstall-date-input"
            type="datetime-local"
            value={uninstallDate}
            onChange={(e) => setUninstallDate(e.target.value)}
            className="swal2-input w-full! m-0! mt-1! px-2! text-sm!"
          />
        </div>
      </div>

      {/* Equipes assignées */}
      <div className="flex gap-3 w-full">
        <div className="flex-1">
          <label className="font-semibold text-gray-700">
            Equipe d'installation
          </label>
          <select
            value={installTeamId}
            onChange={(e) => setinstallTeamId(e.target.value)}
            className="swal2-select w-full! m-0! mt-1! text-sm! h-10! border border-gray-300 rounded"
          >
            <option value="">-- Choisir une équipe --</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="font-semibold text-gray-700">
            Equipe de retrait
          </label>
          <select
            value={uninstallTeamId}
            onChange={(e) => setUninstallTeamId(e.target.value)}
            className="swal2-select w-full! m-0! mt-1! text-sm! h-10! border border-gray-300 rounded"
          >
            <option value="">-- Choisir une équipe --</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="font-semibold text-gray-700">Description</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Détails (optionnel)..."
          className="swal2-textarea w-full! m-0! mt-1! resize-none text-base!"
        />
      </div>

      {/* Photos */}
      <div>
        <label className="font-semibold text-gray-700">Photos</label>
        <div className="flex flex-nowrap gap-4 overflow-x-auto p-3 -mx-3 items-center scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {existingImages
            .filter((img) => !deletedImageIds.includes(img.id))
            .map((img) => (
              <div key={img.id} className="shrink-0">
                <ImageItem
                  src={img.url ? `${baseUrl}${img.url}` : img}
                  onDelete={() =>
                    setDeletedImageIds((prev) => [...prev, img.id])
                  }
                />
              </div>
            ))}

          {newImages.map((file, index) => {
            const url = URL.createObjectURL(file);
            return (
              <div key={`new-${index}`} className="shrink-0">
                <ImageItem
                  src={url}
                  onDelete={() =>
                    setNewImages((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleTriggerUpload}
            className="shrink-0 w-28 h-28 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-400 hover:text-blue-500 hover:border-blue-500 transition-colors bg-white hover:bg-blue-50 cursor-pointer"
            title="Ajouter des photos"
          >
            <Plus />
          </button>
        </div>

        {/* Input cachée */}
        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex items-center gap-2 mt-4 text-sm text-gray-600 bg-blue-50 border border-blue-100 rounded-xl p-3">
          <CircleQuestionMark className="h-5 w-5 text-blue-500 shrink-0" />
          <span>
            Vous pouvez ajouter plusieurs images à la fois. <br />
            Survolez une image pour la supprimer.
          </span>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { Trash2 } from "lucide-react";
import { delete_project } from "../../api/projectsApi.js";
import { delete_all_teams } from "../../api/teamsApi.js";
import { useNavigate } from "react-router";
import Swal from "sweetalert2";
import { errorPopUp, notify } from "../../utils/notify.js";

const BTN_CLASS =
  "w-full bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg cursor-pointer flex justify-center gap-2";
const BOX_CLASS = "bg-red-100 p-4 rounded border border-red-400";

export default function DangerZone({projectId}) {
  const navigate = useNavigate();
  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Êtes-vous sûr ?",
      text: "Cette action est irréversible !",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
    });

    if (result.isConfirmed) {
      try {
        await delete_project(projectId);
        notify("Événement supprimé !");
        navigate("/projects");
      } catch (error) {
        console.error("Error deleting project:", error);
        errorPopUp("Impossible de supprimer l'événement");
      }
    }
  };

  const handleDeleteAllTeams = async () => {  
    const result = await Swal.fire({
      title: "Êtes-vous sûr ?",
      text: "Cette action supprimera toutes les équipes associées à l'événement !",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Supprimer toutes les équipes",
      cancelButtonText: "Annuler",
    });
    if (result.isConfirmed) {
      try {
        await delete_all_teams(projectId);
        notify("Toutes les équipes ont été supprimées !");
      } catch (error) {
        console.error("Error deleting all teams:", error);
        errorPopUp("Impossible de supprimer les équipes");
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-red-300 h-full">
      <h2 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">
        <Trash2 size={24} />
        Actions sensibles
      </h2>

      <div className="space-y-4">
        <div className={BOX_CLASS}>
          <p className="text-red-800 font-bold mb-2">
            Supprimer toutes les équipes associées à cet événement.
          </p>
          <button onClick={handleDeleteAllTeams} className={BTN_CLASS}>
            <Trash2 size={20} />
            Supprimer les équipes
          </button>
        </div>
        <div className={BOX_CLASS}>
          <p className="text-red-800 font-bold mb-2">
            Supprimer définitivement cet événement.
          </p>
          <button onClick={handleDelete} className={BTN_CLASS}>
            <Trash2 size={20} />
            Supprimer l'événement
          </button>
        </div>
      </div>
    </div>
  );
}

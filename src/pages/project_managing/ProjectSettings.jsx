import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import {
  get_projects_by_id,
  update_project,
  delete_project,
} from "../../api/projectsApi";
import { delete_all_teams } from "../../api/teamsApi";
import Swal from "sweetalert2";
import { Trash2, Save } from "lucide-react";
import { errorPopUp, notify } from "../../utils/notify";

export default function ProjectSettings() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const data = await get_projects_by_id(projectId);
        setProject(data);
      } catch (error) {
        console.error("Error loading project:", error);
        errorPopUp("Impossible de charger le projet");
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const name = e.target.name.value;
      const beginsAt = e.target.beginsAt.value;
      const endsAt = e.target.endsAt.value;
      console.log(beginsAt, endsAt);
      const description = e.target.description.value;
      await update_project(projectId, {
        name,
        beginsAt: new Date(beginsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        description,
      });
      notify("Projet mis à jour !");
    } catch (error) {
      console.error("Error updating project:", error);
      errorPopUp("Impossible de mettre à jour le projet");
    }
  };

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
        notify("Projet supprimé !");
        navigate("/projets");
      } catch (error) {
        console.error("Error deleting project:", error);
        errorPopUp("Impossible de supprimer le projet");
      }
    }
  };

  const handleDeleteAllTeams = async () => {
    const result = await Swal.fire({
      title: "Êtes-vous sûr ?",
      text: "Cette action supprimera toutes les équipes associées au projet !",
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

  if (loading) return <div className="p-8 text-center">Chargement...</div>;
  if (!project)
    return <div className="p-8 text-center">Projet introuvable</div>;

  return (
    <div className="p-8 max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Paramètres du projet</h2>

      <form onSubmit={handleSave}>
        <div className="mb-4">
          <label
            className="block text-gray-700 text-sm font-bold mb-2"
            htmlFor="name"
          >
            Nom
          </label>
          <input
            type="text"
            id="name"
            name="name"
            defaultValue={project.name}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            placeholder="Nom du projet"
          />
        </div>

        <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="date"
            >
              Date de début
            </label>
            <input
              type="datetime-local"
              id="beginsAt"
              name="beginsAt"
              defaultValue={formatDateForInput(project.beginsAt)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          <div>
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="date"
            >
              Date de fin
            </label>
            <input
              type="datetime-local"
              id="endsAt"
              name="endsAt"
              defaultValue={formatDateForInput(project.endsAt)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
        </div>

        <div className="mb-6">
          <label
            className="block text-gray-700 text-sm font-bold mb-2"
            htmlFor="description"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={project.description}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-32 resize-none"
            placeholder="Description du projet"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center gap-2 cursor-pointer"
        >
          <Save size={20} />
          Sauvegarder
        </button>
      </form>
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4 text-red-600">Zone de danger</h2>
        <div className="flex bg-red-400/20 p-4 rounded border border-red-300 gap-4 flex-col md:flex-row md:items-center md:justify-between">
          <button
            onClick={handleDeleteAllTeams}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center gap-2 cursor-pointer"
          >
            <Trash2 size={20} />
            Supprimer les équipes du projet
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center gap-2 cursor-pointer"
          >
            <Trash2 size={20} />
            Supprimer le projet
          </button>
        </div>
      </div>
    </div>
  );
}

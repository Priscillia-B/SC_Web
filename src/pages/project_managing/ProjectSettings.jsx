import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { get_projects_by_id } from "../../api/projectsApi.js";
import { Settings } from "lucide-react";
import { errorPopUp } from "../../utils/notify";
import ProjectForm from "../../components/settings/ProjectForm.jsx";
import DangerZone from "../../components/settings/DangerZone.jsx";
import Export from "../../components/settings/exports/Export.jsx";

export default function ProjectSettings() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      try {
        const data = await get_projects_by_id(projectId);
        setProject(data);
      } catch (error) {
        console.error("Error loading project:", error);
        errorPopUp("Impossible de charger l'événement");
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [projectId]);
  const handleProjectUpdate = (updatedData) => {
    setProject((prevProject) => ({
      ...prevProject,
      ...updatedData,
    }));
  };

  if (loading) return <div className="p-8 text-center">Chargement...</div>;
  if (!project)
    return <div className="p-8 text-center">Événement introuvable</div>;

  return (
    <div className="flex flex-col h-full w-full p-6">
      <header className="w-full flex flex-col gap-4 border-b border-gray-200 pb-6 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600 shadow-sm">
            <Settings size={23} />
          </div>
          <div>
            <h1 className="truncate text-2xl font-bold text-gray-800">
              Paramètres : {project.name}
            </h1>
            <p className="text-sm text-gray-500">
              Gérez les informations de base et les actions critiques.
            </p>
          </div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-4">
          <div>
            <ProjectForm project={project} onUpdate={handleProjectUpdate} />
          </div>
          <div className="flex flex-col gap-8">
            <Export project={project} projectId={projectId} />
            <DangerZone projectId={projectId} />
          </div>
        </div>
      </main>
    </div>
  );
}
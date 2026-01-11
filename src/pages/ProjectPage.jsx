import { useState, useEffect } from "react";
import { get_projects, create_project } from "../api/projectsApi.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
import withReactContent from "sweetalert2-react-content";
import CreateProjectForm from "../components/project/CreateProjectForm.jsx";
import { errorPopUp, notify } from "../utils/notify.js";
import ProjectHeader from "../components/project/ProjectHeader.jsx";
import ProjectList from "../components/project/ProjectList.jsx";
import ProjectItem from "../components/project/ProjectItem.jsx";

export default function ProjectPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const MySwal = withReactContent(Swal);

  const navigate = useNavigate();
  const lastVisitedId = localStorage.getItem("lastProject");

  const loadProjects = async () => {
    try {
      const data = await get_projects();
      const sortedData = data.sort(
        (a, b) => new Date(b.beginsAt) - new Date(a.beginsAt)
      );
      setProjects(sortedData);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des événements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const showCreateProjectPopup = () => {
    let formData = { name: "", description: "", beginsAt: "", endsAt: "" };

    MySwal.fire({
      title: "Créer un nouvel événement",
      html: (
        <CreateProjectForm
          onUpdate={(data) => {
            formData = data;
          }}
        />
      ),
      showCancelButton: true,
      confirmButtonText: "Créer",
      cancelButtonText: "Annuler",
      didOpen: () => {
        const confirmBtn = MySwal.getConfirmButton();
        if (confirmBtn) confirmBtn.disabled = true;
      },
      preConfirm: () => {
        if (!formData.name || !formData.beginsAt || !formData.endsAt) {
          MySwal.showValidationMessage(
            "Veuillez remplir tous les champs obligatoires."
          );
          return false;
        }
        if (new Date(formData.beginsAt) >= new Date(formData.endsAt)) {
          MySwal.showValidationMessage(
            "La date de début doit être antérieure à la date de fin."
          );
          return false;
        }
        return formData;
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const projectData = {
            name: result.value.name,
            description: result.value.description,
            beginsAt: new Date(result.value.beginsAt).toISOString(),
            endsAt: new Date(result.value.endsAt).toISOString(),
          };
          await create_project(projectData);
          notify(`"${projectData.name}" a été ajouté.`);
          loadProjects();
        } catch {
          errorPopUp("L'événement n'a pas pu être sauvegardé.");
        }
      }
    });
  };

  const handleClickProject = (projectId) => {
    localStorage.setItem("lastProject", projectId);
    navigate(`/projects/${projectId}`);
  };

  const filteredProjects = projects.filter((project) => {
    const term = searchTerm.toLowerCase();

    const formatDateForSearch = (d) => {
      if (!d) return "";
      return new Date(d)
        .toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
        .toLowerCase();
    };

    const dateStart = formatDateForSearch(project.beginsAt);
    const dateEnd = formatDateForSearch(project.endsAt);

    return (
      project.name.toLowerCase().includes(term) ||
      (project.description &&
        project.description.toLowerCase().includes(term)) ||
      dateStart.includes(term) ||
      dateEnd.includes(term)
    );
  });

  const lastProject = projects.find((p) => String(p.id) === lastVisitedId);

  const projectsToList = filteredProjects.filter((p) => {
    if (!searchTerm && lastProject && p.id === lastProject.id) {
      return false;
    }
    return true;
  });

  if (loading)
    return (
      <div className="flex w-full h-full items-center justify-center text-gray-500">
        Chargement...
      </div>
    );
  if (error)
    return (
      <div className="flex w-full h-full items-center justify-center text-red-500">
        {error}
      </div>
    );

  return (
    <div className="w-full h-full flex flex-col  p-4 md:p-6 bg-gray-50">
      <ProjectHeader
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onAddClick={showCreateProjectPopup}
      />

      <div className="flex-1 overflow-y-auto w-full max-w-6xl mx-auto">
        {!searchTerm && lastProject && (
          <div className="mb-8">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-2">
              Dernier événement visité
            </h3>
            <ProjectItem project={lastProject} onClick={handleClickProject} />
            <hr className="mt-6 border-gray-300" />
          </div>
        )}

        <div className="flex flex-col gap-2">
          {!searchTerm && (
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Tous les événements
            </h3>
          )}

          <ProjectList
            projects={projectsToList}
            searchTerm={searchTerm}
            onProjectClick={handleClickProject}
          />
        </div>
      </div>
    </div>
  );
}

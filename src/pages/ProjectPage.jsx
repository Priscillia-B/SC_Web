import { useState, useEffect } from "react";
import { get_projects, create_project } from "../api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
import withReactContent from "sweetalert2-react-content";
import CreateProjectForm from "../components/CreateProjectForm.jsx";
import  notify  from "../utils/notify.js";

export default function ProjectPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const MySwal = withReactContent(Swal);

  const navigate = useNavigate();

  const loadProjects = async () => {
    try {
      const data = await get_projects();
      setProjects(data);
    } catch (err) {
      setError(err.message || "Erreur lors du chargement des projets");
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
      title: "Créer un nouveau projet",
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
        if (confirmBtn) {
          confirmBtn.disabled = true;
        }
      },
      preConfirm: () => {
        if (!formData.name || !formData.beginsAt || !formData.endsAt) {
          MySwal.showValidationMessage(
            "Veuillez remplir tous les champs obligatoires."
          );
          return false;
        }

        // Validation logique des dates
        if (new Date(formData.beginsAt) >= new Date(formData.endsAt)) {
          MySwal.showValidationMessage(
            "La date de fin doit être après la date de début."
          );
          return false;
        }

        return formData;
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          // Formatage des données pour l'API (ISO Date)
          const projectData = {
            name: result.value.name,
            description: result.value.description,
            beginsAt: new Date(result.value.beginsAt).toISOString(),
            endsAt: new Date(result.value.endsAt).toISOString(),
          };

          await create_project(projectData);

          notify(`"${projectData.name}" a été ajouté.`);
          loadProjects();
        } catch (error) {
          Swal.fire("Erreur", "Le projet n'a pas pu être sauvegardé.", "error");
          console.error("Erreur création projet:", error);
        }
      }
    });
  };
  const handleClickProject = (projectId) => {
    navigate(`/projets/${projectId}`);
  };

  if (loading) {
    return <p className="text-center mt-8">Chargement...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-8">{error}</p>;
  }

  return (
    <div className="h-full flex flex-col items-center bg-gray-100">
      <h1 className="text-4xl text-center mt-8">Gestion des projets</h1>
      <div className="flex flex-col w-full max-w-4xl p-8">
        {projects.map((project, index) => (
          <div
            key={index}
            className="mb-4 p-4 bg-white rounded shadow cursor-pointer hover:bg-gray-50 hover:shadow-md transition duration-200"
            onClick={() => handleClickProject(project.id)}
          >
            <h2 className="text-2xl font-semibold">{project.name}</h2>
            <p className="text-gray-600 mt-2">{project.description}</p>
          </div>
        ))}
      </div>
      <div
        className="border border-blue-500 bg-white p-4 m-4 rounded-lg shadow-md cursor-pointer 
             hover:bg-blue-50 hover:shadow-lg transition duration-200"
        onClick={() => showCreateProjectPopup()}
      >
        <p className="text-sm font-medium text-blue-600 text-center">
          Ajouter un projet
        </p>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { get_projects, create_project } from "../api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";

export default function ProjectPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const showCreateProjectPopup = async () => {
    const { value: formValues } = await Swal.fire({
      name: "Ajouter un nouveau projet",
      title: "Créer un nouveau projet",
      html: `
            <div for="swal-input2" style="display:block; text-align:left; font-weight:bold;">
              Titre :
            </div>
            <input 
                id="swal-input-title" 
                class="swal2-input" 
                placeholder="Titre du projet"
                style="margin-bottom: 20px;"
                required>
            <div for="swal-input2" style="display:block; text-align:left; font-weight:bold;">
              Description:
            </div>
            <textarea 
                id="swal-input-description" 
                class="swal2-textarea" 
                placeholder="Description du projet (optionnel)"></textarea>`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Créer le projet",
      cancelButtonText: "Annuler",

      preConfirm: () => {
        const name = document.getElementById("swal-input-title").value.trim();
        const description = document
          .getElementById("swal-input-description")
          .value.trim();

        if (!name) {
          Swal.showValidationMessage(
            "Veuillez entrer un titre pour le projet."
          );
          return false;
        }

        return {
          name: name,
          description: description,
        };
      },
    });

    if (formValues) {
      try {
        await create_project(formValues);

        Swal.fire({
          name: "Projet créé!",
          text: `"${formValues.name}" a été ajouté.`,
          icon: "success",
        });

        loadProjects();
      } catch (error) {
        Swal.fire("Erreur", "Le projet n'a pas pu être sauvegardé.", "error");
        console.error("Erreur création projet:", error);
      }
    }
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

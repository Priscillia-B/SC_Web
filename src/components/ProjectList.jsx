import { useEffect, useState } from "react";
import { create_project, get_projects } from "../api.js";
import Swal from "sweetalert2";

export default function ProjectList({ selectedProjectId, onProjectSelect }) {
  const [projects, setProjects] = useState([]);
  const loadProjects = async () => {
    try {
      const res = await get_projects();
      setProjects(res);
    } catch (error) {
      console.error("Erreur chargement projets :", error);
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

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="space-y-4 overflow-y-scroll">
        {projects.length > 0 ? (
          projects.map((project) => (
            <div
              key={project.id}
              className={`border p-4 rounded shadow cursor-pointer hover:bg-gray-100 ${
                selectedProjectId === project.id ? "bg-blue-100" : ""
              }`}
              onClick={() => onProjectSelect(project.id)}
            >
              <h3 className="text-lg font-semibold">{project.name}</h3>
              <p className="text-sm text-gray-600 break-all">
                {project.description}
              </p>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500">
            Aucun projet disponible
          </div>
        )}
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

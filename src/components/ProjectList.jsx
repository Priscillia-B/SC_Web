import { useEffect, useState } from "react";
import { get_projects } from "../api.js";

export default function ProjectList({ onSelect }) {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await get_projects();
        setProjects(res);
      } catch (error) {
        console.error("Erreur chargement projets :", error);
      }
    };
    loadProjects();
  }, []);

  return (
    <div className="space-y-4">
    {projects.length > 0 ? (
      projects.map((project) => (
        <div
          key={project.id}
          className="border p-4 rounded shadow cursor-pointer hover:bg-gray-100"
          onClick={() => onSelect(project.id)}
        >
          <h3 className="text-lg font-semibold">{project.name}</h3>
          <p className="text-sm text-gray-600">{project.description}</p>
        </div>
      ))
    ) : (
      <div className="text-center text-gray-500">Aucun projet disponible</div>
    )}
  </div>
  );
}

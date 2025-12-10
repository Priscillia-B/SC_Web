import { FolderOpen } from "lucide-react";
import ProjectItem from "./ProjectItem.jsx";

export default function ProjectList({ projects, onProjectClick, searchTerm }) {
  
  if (projects.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-gray-400">
        <FolderOpen size={64} className="mb-4 opacity-20" />
        <p className="text-lg font-medium">
          {searchTerm ? "Aucun résultat trouvé" : "Aucun événement pour le moment"}
        </p>
        <p className="text-sm">
          {searchTerm
            ? `Essayez avec un autre terme que "${searchTerm}"`
            : "Commencez par en créer un nouveau."}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto pb-6 flex flex-col gap-4">
      {projects.map((project) => (
        <ProjectItem 
          key={project.id} 
          project={project} 
          onClick={onProjectClick} 
        />
      ))}
    </div>
  );
}
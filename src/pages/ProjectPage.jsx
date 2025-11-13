import { useState } from "react";
import NavBar from "../components/NavBar";
import ProjectList from "../components/ProjectList";
import Map from "../components/Map";
import MeasureList from "../components/MeasureList";
import "leaflet/dist/leaflet.css";

export default function ProjectPage() {
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  return (
    <>
      <NavBar />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        {/* Liste des projets à gauche */}
        <div className="lg:col-span-2">
          <ProjectList onSelect={setSelectedProjectId} />
        </div>

        {/* Carte au centre */}
        <div className="lg:col-span-7 h-[500px]">
          {selectedProjectId ? (
            <Map projectId={selectedProjectId} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Sélectionnez un projet pour afficher la carte
            </div>
          )}
        </div>

        {/* Liste des mesures à droite */}
        <div className="lg:col-span-3">
          {selectedProjectId ? (
            <MeasureList projectId={selectedProjectId} />
          ) : (
            <div className="text-gray-500 text-center mt-20">
              Aucune mesure à afficher
            </div>
          )}
        </div>
      </div>
    </>
  );
}

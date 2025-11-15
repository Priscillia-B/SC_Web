import { useState } from "react";
import ProjectList from "../components/ProjectList";
import Map from "../components/Map";
import MeasureList from "../components/MeasureList";
import "leaflet/dist/leaflet.css";

export default function ProjectPage() {
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);

  /**
   * Triggers a cross-component state synchronization (refresh) after a successful API write.
   * Increments a shared 'refreshKey' in the parent, forcing the Map
   * to reload its data from the API to ensure UI consistency.
   */
  const handleMeasuresUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        <div className="lg:col-span-2">
          <ProjectList onSelect={setSelectedProjectId} />
        </div>

        <div className="lg:col-span-8 h-[500px]">
          {selectedProjectId ? (
            <Map projectId={selectedProjectId} refreshKey={refreshKey} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Sélectionnez un projet pour afficher la carte
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedProjectId ? (
            <MeasureList
              projectId={selectedProjectId}
              onMeasuresUpdated={handleMeasuresUpdated}
            />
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

import { useState, useEffect } from "react";
import ProjectList from "../components/ProjectList";
import Map from "../components/Map";
import MeasureList from "../components/MeasureList";
import "leaflet/dist/leaflet.css";
import { get_projects_by_id, get_equipements } from "../api";

export default function ProjectPage() {
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [hoverMeasureId, setHoverMeasureId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);
  const [measures, setMeasures] = useState(null);
  const [equipments, setEquipments] = useState(null);
  const [centerCoords, setCenterCoords] = useState([48.5839, 7.7455]);

  /**
   * Triggers a cross-component state synchronization (refresh) after a successful API write.
   * Increments a shared 'refreshKey' in the parent, forcing the Map
   * to reload its data from the API to ensure UI consistency.
   */
  const handleMeasuresUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!selectedProjectId) return;

        const res = await get_projects_by_id(selectedProjectId);
        setMeasures(res.securityMeasures);
      } catch (error) {
        console.error("Erreur lors du chargement des mesures :", error);
      }
    };

    loadData();
  }, [selectedProjectId, refreshKey]);

  // Get all possible equipments
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await get_equipements();
        setEquipments(res);
      } catch (error) {
        console.error("Erreur chargement projets :", error);
      }
    };
    loadProjects();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 h-full">
      <div className="lg:col-span-2 h-full overflow-y-auto pr-2">
        <ProjectList
          selectedProjectId={selectedProjectId}
          onProjectSelect={setSelectedProjectId}
        />
      </div>

      <div className="lg:col-span-8 h-full bg-gray-100 rounded-lg overflow-hidden">
        {selectedProjectId ? (
          <Map
            measures={measures}
            centerCoords={centerCoords}
            equipments={equipments}
            onMeasuresUpdated={handleMeasuresUpdated}
            setHoverMeasureId={setHoverMeasureId}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Veuillez sélectionner un projet pour afficher la carte
          </div>
        )}
      </div>

      <div className="lg:col-span-2 h-full overflow-y-auto pl-2">
        {selectedProjectId ? (
          <MeasureList
            measures={measures}
            projectId={selectedProjectId}
            onMeasuresUpdated={handleMeasuresUpdated}
            setCenterCoords={setCenterCoords}
            equipments={equipments}
            hoverMeasureId={hoverMeasureId}
            selectedProjectId={selectedProjectId}
          />
        ) : (
          <div className="text-gray-500 text-center mt-20">
            Veuillez sélectionner un projet pour afficher les mesures
          </div>
        )}
      </div>
    </div>
  );
}

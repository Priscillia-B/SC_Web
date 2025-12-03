import { useState, useEffect } from "react";
import Map from "../../components/map/Map";
import MeasureList from "../../components/measures/MeasureList";
import "leaflet/dist/leaflet.css";
import { get_projects_by_id, get_equipements } from "../../api/projectsApi";
import { useParams } from "react-router";

export default function ProjectMap() {
  const { projectId } = useParams();
  const [hoverMeasureId, setHoverMeasureId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);
  const [project, setProject] = useState(null);
  const [equipments, setEquipments] = useState(null);
  const [centerCoords, setCenterCoords] = useState([48.5839, 7.7455]);

  /**
   * Triggers a cross-component state synchronization (refresh) after a successful API write.
   * Increments a shared 'refreshKey' in the parent, forcing the Map
   * to reload its data from the API to ensure UI consistency.
   */
  const handleMapUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);
      } catch (error) {
        console.error("Erreur lors du chargement des mesures :", error);
      }
    };

    loadData();
  }, [projectId, refreshKey]);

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

  if (!project || !equipments) {
    return (
      <div className="flex w-full h-full items-center justify-center text-xl text-gray-500">
        Chargement des données du projet...
      </div>
    );
  }

  return (
    <div className="flex w-full h-full">
      <div className="flex-1 h-full bg-gray-100 rounded-lg overflow-hidden">
        <Map
          project={project}
          centerCoords={centerCoords}
          equipments={equipments}
          updateMap={handleMapUpdated}
          setHoverMeasureId={setHoverMeasureId}
        />
      </div>

      <div className="w-64 h-full overflow-y-auto p-2 border-l bg-white">
        <MeasureList
          measures={project.securityMeasures}
          projectId={projectId}
          onMeasuresUpdated={handleMapUpdated}
          setCenterCoords={setCenterCoords}
          equipments={equipments}
          hoverMeasureId={hoverMeasureId}
        />
      </div>
    </div>
  );
}

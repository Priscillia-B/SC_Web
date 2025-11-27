import { useState, useEffect } from "react";
import Map from "../../components/Map";
import MeasureList from "../../components/MeasureList";
import "leaflet/dist/leaflet.css";
import { get_projects_by_id, get_equipements } from "../../api";
import { useParams } from "react-router";

export default function ProjectPage() {
  const { projectId } = useParams();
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
        const res = await get_projects_by_id(projectId);
        setMeasures(res.securityMeasures);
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 w-full h-full">
      <div className="lg:col-span-9 h-full bg-gray-100 rounded-lg overflow-hidden">
        <Map
          measures={measures}
          centerCoords={centerCoords}
          equipments={equipments}
          onMeasuresUpdated={handleMeasuresUpdated}
          setHoverMeasureId={setHoverMeasureId}
        />
      </div>

      <div className="lg:col-span-3 h-full overflow-y-auto p-2">
        <MeasureList
          measures={measures}
          projectId={projectId}
          onMeasuresUpdated={handleMeasuresUpdated}
          setCenterCoords={setCenterCoords}
          equipments={equipments}
          hoverMeasureId={hoverMeasureId}
        />
      </div>
    </div>
  );
}

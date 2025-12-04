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

  const handleMapUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);
      } catch (error) {
        console.error("Erreur lors du chargement du projet :", error);
        console.error("Erreur lors du chargement du projet :", error);
      }
    };

    loadData();
  }, [projectId, refreshKey]);

  useEffect(() => {
    const loadEquipments = async () => {
      try {
        const res = await get_equipements();
        setEquipments(res);
      } catch (error) {
        console.error("Erreur chargement équipements :", error);
        console.error("Erreur chargement équipements :", error);
      }
    };
    loadEquipments();
    loadEquipments();
  }, []);

  if (!project || !equipments) {
    return (
      <div className="flex w-full h-full items-center justify-center text-xl text-gray-500 bg-gray-50 animate-pulse">
        Chargement des données...
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Map
          project={project}
          centerCoords={centerCoords}
          equipments={equipments}
          updateMap={handleMapUpdated}
          setHoverMeasureId={setHoverMeasureId}
        />
      </div>

      <div className="absolute right-4 top-4 h-[70%] w-90 flex flex-col bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 overflow-hidden">
        <div className="p-4 border-b border-gray-200/50 bg-white/40 backdrop-blur-sm">
          <h2 className="font-bold text-gray-800 text-lg">
            Mesures ({project.securityMeasures?.length || 0})
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-400/50 scrollbar-track-transparent">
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
    </div>
  );
}

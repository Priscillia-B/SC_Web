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
      }
    };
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
    // CONTENEUR RELATIF : Permet de positionner les enfants en 'absolute' par rapport à lui
    <div className="relative w-full h-full overflow-hidden">
      
      {/* 1. LA CARTE : En arrière-plan (z-0), prend tout l'espace (inset-0) */}
      <div className="absolute inset-0 z-0">
        <Map
          project={project}
          centerCoords={centerCoords}
          equipments={equipments}
          updateMap={handleMapUpdated}
          setHoverMeasureId={setHoverMeasureId}
        />
      </div>

      {/* 2. LA LISTE FLOTTANTE : Par-dessus la carte (z-[1000]) */}
      <div className="
          absolute 
          right-4                /* Marge à droite */
          top-4                  /* Collé en haut avec une petite marge */
          h-[70%]                /* Hauteur fixe (60% de l'écran) */
          w-90                   /* Largeur fixe */
          z-[1000]               /* Au-dessus de la carte Leaflet */
          flex flex-col 
          bg-white/80            /* Fond blanc semi-transparent */
          backdrop-blur-md       /* Effet de flou derrière la liste */
          rounded-2xl            /* Bords arrondis */
          shadow-xl              /* Ombre portée */
          border border-white/50 /* Bordure fine */
          overflow-hidden
      ">
        
        {/* En-tête de la liste */}
        <div className="p-4 border-b border-gray-200/50 bg-white/40 backdrop-blur-sm">
          <h2 className="font-bold text-gray-800 text-lg">
            Mesures ({project.securityMeasures?.length || 0})
          </h2>
        </div>

        {/* Zone de contenu scrollable */}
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

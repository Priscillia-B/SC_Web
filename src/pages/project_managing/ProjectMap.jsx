import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { get_projects_by_id, get_equipements } from "../../api/projectsApi";
import Map from "../../components/map/Map";
import MeasureList from "../../components/measures/MeasureList";
import Timeline from "../../components/map/Timeline";
import MapFilter from "../../components/map/MapFilter";
import "leaflet/dist/leaflet.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ProjectMap() {
  const { projectId } = useParams();
  const [hoverMeasureId, setHoverMeasureId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);
  const [project, setProject] = useState(null);
  const [equipments, setEquipments] = useState(null);
  const [centerCoords, setCenterCoords] = useState([48.5839, 7.7455]);

  // Timeline states
  const [showTimeline, setShowTimeline] = useState(false);
  const [timelineValue, setTimelineValue] = useState(null);
  const [activeDate, setActiveDate] = useState(null);
  const [filterEquipmentIds, setFilterEquipmentIds] = useState([]); // Array vide = ALL
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleMapUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);

        // Initialize timeline with calculated start based on measures
        if (res.securityMeasures && timelineValue === null) {
          const measuresWithDates = res.securityMeasures.filter(
            (m) => m.installDate && m.uninstallDate
          );
          if (measuresWithDates.length > 0) {
            const installDates = measuresWithDates.map((m) =>
              new Date(m.installDate).getTime()
            );
            const earliestInstall = Math.min(...installDates);
            const oneHour = 60 * 60 * 1000;
            const start = earliestInstall - oneHour;
            setTimelineValue(start);
            setActiveDate(start);
          }
        }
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

  // Calculer la plage de la timeline basée sur les mesures
  const measuresWithDates =
    project?.securityMeasures?.filter(
      (m) => m.installDate && m.uninstallDate
    ) || [];
  const measuresWithoutDates =
    project?.securityMeasures?.filter(
      (m) => !m.installDate || !m.uninstallDate
    ) || [];

  let startDate = 0;
  let endDate = 0;

  if (measuresWithDates.length > 0) {
    const installDates = measuresWithDates.map((m) =>
      new Date(m.installDate).getTime()
    );
    const uninstallDates = measuresWithDates.map((m) =>
      new Date(m.uninstallDate).getTime()
    );

    const earliestInstall = Math.min(...installDates);
    const latestUninstall = Math.max(...uninstallDates);

    // 1h avant la première mesure et 1h après la dernière
    const oneHour = 60 * 60 * 1000;
    startDate = earliestInstall - oneHour;
    endDate = latestUninstall + oneHour;
  }

  // Filtrer les mesures selon la timeline avec date complete
  const timelineFilteredMeasures = project?.securityMeasures?.filter((m) => {
    if (!showTimeline) return true;
    if (!m.installDate || !m.uninstallDate) return false;

    const currentTime = activeDate ?? timelineValue;
    if (currentTime === null) return true;

    const install = new Date(m.installDate).getTime();
    const uninstall = new Date(m.uninstallDate).getTime();
    return currentTime >= install && currentTime <= uninstall;
  });

  // Filtrer par Type d'équipement (ID précis)
  const filteredMeasures = timelineFilteredMeasures?.filter((m) => {
    if (filterEquipmentIds.length === 0) return true;
    return m.equipment && filterEquipmentIds.includes(String(m.equipment.id));
  });

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Map
          project={project}
          centerCoords={centerCoords}
          equipments={equipments}
          updateMap={handleMapUpdated}
          setHoverMeasureId={setHoverMeasureId}
          measures={filteredMeasures}
          hideToolbox={showTimeline}
          isSidebarOpen={isSidebarOpen}
        />
      </div>

      <Timeline
        show={showTimeline}
        onToggle={() => setShowTimeline(!showTimeline)}
        startDate={startDate}
        endDate={endDate}
        value={timelineValue}
        onChange={setTimelineValue}
        onRelease={() => setActiveDate(timelineValue)}
        hiddenMeasuresCount={measuresWithoutDates.length}
        hasValidRange={measuresWithDates.length > 0}
      />

      {/* Sidebar avec bouton de toggle */}
      <div
        className={`absolute top-4 right-0 h-[75%] flex items-start z-[500] transition-transform duration-300 pointer-events-none ${
          isSidebarOpen ? "translate-x-0" : "translate-x-[calc(100%-48px)]"
        }`}
      >
        <div className="h-full pt-2 pointer-events-auto">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="bg-white/90 backdrop-blur-xl p-2 rounded-l-xl rounded-r-none shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.1)] border border-r-0 border-white/60 cursor-pointer hover:bg-white text-gray-700 hover:text-blue-600 outline-none transition-colors relative"
            title={isSidebarOpen ? "Masquer la liste" : "Afficher la liste"}
            style={{ marginRight: -1 }} 
          >
            {isSidebarOpen ? (
              <ChevronRight size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>
        </div>

        <div className="w-96 h-full flex flex-col bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/60 overflow-hidden mr-4 pointer-events-auto relative">
          {isFilterOpen && (
            <div
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm z-40 transition-opacity duration-300"
              onClick={() => setIsFilterOpen(false)}
            />
          )}

          <MapFilter
            equipments={equipments}
            filterEquipmentIds={filterEquipmentIds}
            setFilterEquipmentIds={setFilterEquipmentIds}
            filteredMeasuresCount={filteredMeasures?.length || 0}
            isFilterOpen={isFilterOpen}
            setIsFilterOpen={setIsFilterOpen}
          />

          <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-300/50 scrollbar-track-transparent bg-gray-50/30">
            <MeasureList
              measures={filteredMeasures}
              projectId={projectId}
              onMeasuresUpdated={handleMapUpdated}
              setCenterCoords={setCenterCoords}
              hoverMeasureId={hoverMeasureId}
              isSidebarOpen={isSidebarOpen}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

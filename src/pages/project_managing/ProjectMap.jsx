import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { get_projects_by_id, get_equipements } from "../../api/projectsApi";
import { get_runner_zone } from "../../api/geometrieApi";
import Map from "../../components/map/Map";
import MeasureList from "../../components/measures/MeasureList";
import Timeline from "../../components/map/timeline/Timeline";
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
  const [showIncomplete, setShowIncomplete] = useState(false);
  const [filterEquipmentIds, setFilterEquipmentIds] = useState([]); // Array vide = ALL
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [runnerZones, setRunnerZones] = useState([]); // Zones des coureurs

  const handleMapUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);

        // Initialize timeline with calculated start based on project dates and measures
        if (timelineValue === null && res.beginsAt) {
          let startTime = new Date(res.beginsAt).getTime();
          const oneHour = 60 * 60 * 1000;

          if (res.securityMeasures) {
            const measuresWithDates = res.securityMeasures.filter(
              (m) => m.installDate && m.uninstallDate
            );
            if (measuresWithDates.length > 0) {
              const installDates = measuresWithDates.map((m) =>
                new Date(m.installDate).getTime()
              );
              const earliestInstall = Math.min(...installDates);
              if (earliestInstall < startTime) {
                startTime = earliestInstall;
              }
            }
          }

          const start = startTime - oneHour;
          setTimelineValue(start);
          setActiveDate(start);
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

  // Récupérer les zones des coureurs quand la timeline change
  useEffect(() => {
    const fetchRunnerZones = async () => {
      if (!showTimeline || !project?.geometries) {
        setRunnerZones([]);
        return;
      }

      const currentTime = activeDate ?? timelineValue;
      if (currentTime === null) {
        setRunnerZones([]);
        return;
      }

      // Filtrer les géométries qui sont des parcours (lignes avec startDate, slowestSpeed, fastestSpeed)
      const pathGeometries = project.geometries.filter(
        (geom) =>
          geom.type === "line" &&
          geom.startDate &&
          geom.slowestSpeed &&
          geom.fastestSpeed
      );

      if (pathGeometries.length === 0) {
        setRunnerZones([]);
        return;
      }

      // Convertir le timestamp en format ISO
      if (!currentTime || isNaN(currentTime)) {
        setRunnerZones([]);
        return;
      }
      const currentTimeISO = new Date(currentTime).toISOString();

      // Récupérer les zones pour chaque parcours
      const zonePromises = pathGeometries.map(async (geom) => {
        try {
          // Ne pas appeler l'API si l'heure actuelle est avant le début du parcours
          if (
            geom.startDate &&
            currentTime < new Date(geom.startDate).getTime()
          ) {
            return null;
          }

          const result = await get_runner_zone(geom.id, currentTimeISO);
          return {
            geometryId: geom.id,
            coordinates: result.runnerZoneCoordinates,
            info: result.info,
          };
        } catch (error) {
          // Ignorer silencieusement les erreurs 400 (Bad Request) courantes lors du défilement
          if (error?.message?.includes("before start date")) {
            return null;
          }

          console.error(
            `Erreur lors de la récupération de la zone pour le parcours ${geom.id}:`,
            error
          );
          return null;
        }
      });

      const zones = await Promise.all(zonePromises);
      setRunnerZones(zones.filter((zone) => zone !== null));
    };

    fetchRunnerZones();
  }, [showTimeline, activeDate, timelineValue, project]);

  if (!project || !equipments) {
    return (
      <div className="flex w-full h-full items-center justify-center text-xl text-gray-500 bg-gray-50 animate-pulse">
        Chargement des données...
      </div>
    );
  }

  const measuresWithoutDates =
    project?.securityMeasures?.filter(
      (m) => !m.installDate || !m.uninstallDate
    ) || [];

  let startDate = 0;
  let endDate = 0;

  if (project?.beginsAt && project?.endsAt) {
    let startTime = new Date(project.beginsAt).getTime();
    let endTime = new Date(project.endsAt).getTime();

    // Récupérer toutes les dates valides pour étendre la timeline
    const allInstallDates =
      project?.securityMeasures
        ?.map((m) => (m.installDate ? new Date(m.installDate).getTime() : null))
        .filter((d) => d !== null) || [];

    const allUninstallDates =
      project?.securityMeasures
        ?.map((m) =>
          m.uninstallDate ? new Date(m.uninstallDate).getTime() : null
        )
        .filter((d) => d !== null) || [];

    if (allInstallDates.length > 0) {
      const earliestInstall = Math.min(...allInstallDates);
      if (earliestInstall < startTime) startTime = earliestInstall;
    }

    if (allUninstallDates.length > 0) {
      const latestUninstall = Math.max(...allUninstallDates);
      if (latestUninstall > endTime) endTime = latestUninstall;
    }

    // 1h avant la première mesure et 1h après la dernière
    const oneHour = 60 * 60 * 1000;
    startDate = startTime - oneHour;
    endDate = endTime + oneHour;
  }

  // Recupérer toutes les dates d'interventions pour le mode pas à pas
  let interventionDates = [];
  if (project?.securityMeasures) {
    project.securityMeasures.forEach((m) => {
      if (m.installDate)
        interventionDates.push(new Date(m.installDate).getTime());
      if (m.uninstallDate)
        interventionDates.push(new Date(m.uninstallDate).getTime());

      if (showIncomplete) {
        if (!m.installDate && project.beginsAt) {
          interventionDates.push(new Date(project.beginsAt).getTime());
        }
        if (!m.uninstallDate && project.endsAt) {
          interventionDates.push(new Date(project.endsAt).getTime());
        }
      }
    });
  }

  // Ajouter les bornes de la timeline comme points d'arrêt
  if (startDate !== 0) interventionDates.push(startDate);
  if (endDate !== 0) interventionDates.push(endDate);

  // Trier et dédoublonner
  const uniqueInterventionDates = [...new Set(interventionDates)].sort(
    (a, b) => a - b
  );

  // Filtrer les mesures selon la timeline avec date complete
  const timelineFilteredMeasures = project?.securityMeasures?.filter((m) => {
    if (!showTimeline) return true;

    // Si pas de dates du tout et showIncomplete est faux, on filtre
    if ((!m.installDate || !m.uninstallDate) && !showIncomplete) return false;

    const rawTime = activeDate ?? timelineValue;
    if (rawTime === null) return true;

    const currentTime = Number(rawTime);
    if (isNaN(currentTime)) return false;

    let install, uninstall;

    if (showIncomplete && (!m.installDate || !m.uninstallDate)) {
      install = m.installDate
        ? new Date(m.installDate).getTime()
        : new Date(project.beginsAt).getTime();

      uninstall = m.uninstallDate
        ? new Date(m.uninstallDate).getTime()
        : new Date(project.endsAt).getTime();
    } else {
      if (!m.installDate || !m.uninstallDate) return false;
      install = new Date(m.installDate).getTime();
      uninstall = new Date(m.uninstallDate).getTime();
    }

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
          runnerZones={runnerZones}
        />
      </div>

      <Timeline
        show={showTimeline}
        onToggle={() => setShowTimeline(!showTimeline)}
        startDate={startDate}
        endDate={endDate}
        value={timelineValue}
        onChange={setTimelineValue}
        onRelease={(val) => {
          const v = val ?? timelineValue;
          if (typeof v === "number" && !isNaN(v)) {
            setActiveDate(v);
          }
        }}
        hiddenMeasuresCount={measuresWithoutDates.length}
        hasValidRange={startDate !== 0 && endDate !== 0}
        interventionDates={uniqueInterventionDates}
        showIncomplete={showIncomplete}
        onToggleIncomplete={() => setShowIncomplete(!showIncomplete)}
      />

      {/* Sidebar avec bouton de toggle */}
      <div
        className={`absolute top-4 right-0 h-[75%] flex items-start z-500 transition-transform duration-300 pointer-events-none ${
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

import { useState, useEffect, useContext } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import Swal from "sweetalert2";
import { baseUrl } from "../../../apiUrl.js";
import {
  create_geometrie,
  delete_geometrie,
  update_geometrie,
} from "../../api/geometrieApi.js";
import {
  delete_measure,
  update_measures,
  create_measure,
} from "../../api/measuresApi.js";
import { FlyToLocation } from "../../utils/mapTools.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";
import MapClickHandler from "./MapClickHandler.jsx";
import ToolBox from "./toolbox/ToolBox.jsx";
import SearchBar from "./SearchBar.jsx";
import MeasureLayer from "./MeasureLayer";
import MeasurePopUp from "../measures/MeasurePopUp.jsx";
import ProjectHeader from "./ProjectHeader";
import ActiveEditingLayer from "./ActiveEditingLayer";
import GeometryLayer from "./GeometryLayer";
import RunnerZoneLayer from "./RunnerZoneLayer";
import { useMeasureManager } from "../../hooks/useMeasureManager.js";
import { useEquipmentLogic } from "../../hooks/useEquipmentLogic.js";
import { formatDateForInput } from "../../utils/conversion.js";
import { MODES } from "../../utils/constant.js";
import HereTileLayer from "./HereTileLayer";
import { OnlineContext } from "../../utils/onlineContext";

const ZoomHandler = ({ maxZoom }) => {
  const map = useMap();

  useEffect(() => {
    map.setMaxZoom(maxZoom);
  }, [maxZoom, map]);

  return null;
};

const PaneSetup = () => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    if (!map.getPane("polygonPane")) {
      const polygonPane = map.createPane("polygonPane");
      polygonPane.style.zIndex = "400"; 
    }

    if (!map.getPane("linePane")) {
      const linePane = map.createPane("linePane");
      linePane.style.zIndex = "450"; 
    }

    if (!map.getPane("equipmentPane")) {
      const equipmentPane = map.createPane("equipmentPane");
      equipmentPane.style.zIndex = "600"; 
    }

    if (!map.getPane("pointPane")) {
      const pointPane = map.createPane("pointPane");
      pointPane.style.zIndex = "700";
    }
  }, [map]);

  return null;
};

export default function Map({
  project,
  centerCoords,
  equipments,
  updateMap,
  setHoverMeasureId,
  measures,
  hideToolbox = false,
  isSidebarOpen = true,
  runnerZones = [],
}) {
  const [activeMode, setActiveMode] = useState(MODES.MOUSE);
  const [editingShape, setEditingShape] = useState(null);
  const [tempColor, setTempColor] = useState("#3388ff");

  // Gestion du changement de map via contexte global
  const { isOnline } = useContext(OnlineContext);
  const currentMaxZoom = isOnline ? 20 : 18;

  // Navigation state
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);

  const showMeasurePopup = MeasurePopUp(updateMap, project.id);
  const geometries = project?.geometries || [];
  const measuresToDisplay = measures ?? project.securityMeasures ?? [];

  // Hook pour la gestion des measures
  const measureManager = useMeasureManager(project, updateMap, activeMode);

  // Reset de l'état de dessin/édition
  const handleClearDrawing = () => {
    setEditingShape(null);
  };

  // Logique d'équipement
  const {
    currentSelectedEquipment,
    handleEquipmentChange,
    handleStartEditingMeasure,
  } = useEquipmentLogic({
    activeMode,
    modes: MODES,
    editingShape,
    setEditingShape,
    equipments,
    measureManager,
    handleClearDrawing,
    setActiveMode,
  });

  // Gestion des clics sur la carte
  const handleMapClick = (latlng) => {
    const { lat, lng } = latlng;

    // Géométries classiques (Polygon, Line, Point, Path)
    if (
      [MODES.POLYGON, MODES.LINE, MODES.POINT, MODES.PATH].includes(activeMode)
    ) {
      const shapeType = activeMode === MODES.PATH ? MODES.LINE : activeMode;

      if (
        !editingShape ||
        editingShape.id !== "temp-creation" ||
        activeMode === MODES.POINT
      ) {
        setEditingShape({
          id: "temp-creation",
          type: shapeType,
          isPath: activeMode === MODES.PATH,
          coordinates: activeMode === MODES.POINT ? [lat, lng] : [[lat, lng]],
          title: "",
          comment: "",
          fillColor: tempColor,
        });
      } else {
        setEditingShape((prev) => ({
          ...prev,
          coordinates: [...prev.coordinates, [lat, lng]],
        }));
      }
      return;
    }

    // Measures
    if (activeMode === MODES.MEASURE) {
      const isPolyline = currentSelectedEquipment?.isPolyline || false;
      const equipmentId = currentSelectedEquipment?.id || null;

      if (isPolyline) {
        // Ligne
        if (!editingShape || editingShape.id !== "temp-measure") {
          setEditingShape({
            id: "temp-measure",
            type: MODES.MEASURE,
            equipmentId: equipmentId,
            isPolyline: true,
            coordinates: [[lat, lng]],
          });
        } else {
          setEditingShape((prev) => ({
            ...prev,
            coordinates: [...prev.coordinates, [lat, lng]],
          }));
        }
      } else {
        // Point
        setEditingShape({
          id: "temp-measure",
          type: MODES.MEASURE,
          equipmentId: equipmentId,
          isPolyline: false,
          coordinates: [lat, lng],
        });
      }
    }
  };

  // Validation et sauvegarde dessin
  const handleValidateDrawing = async (finalOptions) => {
    if (!editingShape) return false;

    if (editingShape.isPath) {
      if (editingShape.coordinates.length < 2) {
        errorPopUp(
          "Une ligne doit avoir au moins 2 points.",
          "Impossible",
          "warning"
        );
        return false;
      }

      const isCreation = editingShape.id === "temp-creation";
      const pathData = {
        coordinates: editingShape.coordinates,
        style: {
          color: finalOptions.fillColor,
          weight: 3,
          opacity: 0.8,
          fill: false,
          fillColor: "transparent",
          fillOpacity: 0,
        },
      };

      try {
        const payload = {
          type: MODES.LINE,
          title: finalOptions.title,
          comment: finalOptions.comment,
          projectId: project.id,
          startDate: new Date(finalOptions.startDate).toISOString(),
          slowestSpeed: parseFloat(finalOptions.slowestSpeed),
          fastestSpeed: parseFloat(finalOptions.fastestSpeed),
          data: pathData,
        };

        if (isCreation) {
          await create_geometrie(payload);
        } else {
          await update_geometrie(editingShape.id, payload);
        }
        notify("Parcours enregistré !");
        handleClearDrawing();
        setActiveMode(MODES.MOUSE);
        updateMap();
        return true;
      } catch {
        errorPopUp("Erreur lors de l'enregistrement du parcours.");
        return false;
      }
    }

    if (editingShape.type === MODES.MEASURE) {
      const isCreation = editingShape.id === "temp-measure";

      // Préparation des coordonnées {x, y} pour le back
      let posToSave;
      if (editingShape.isPolyline) {
        if (editingShape.coordinates.length < 2) {
          errorPopUp(
            "Une ligne doit avoir au moins 2 points.",
            "Impossible",
            "warning"
          );
          return false;
        }
        posToSave = editingShape.coordinates.map((p) => ({ x: p[0], y: p[1] }));
      } else {
        posToSave = {
          x: editingShape.coordinates[0],
          y: editingShape.coordinates[1],
        };
      }

      try {
        const measurePayload = {
          pos: posToSave,
          ...(isCreation && { projectId: project.id }),
          poseAt: project.beginsAt,
          deposeAt: project.endsAt,
          equipmentId: editingShape.equipmentId ?? null,
        };

        if (isCreation) {
          await create_measure(measurePayload);
        } else {
          await update_measures(editingShape.id, measurePayload);
        }
        notify(isCreation ? "Mesure ajoutée !" : "Mesure modifiée !");
        handleClearDrawing();
        setActiveMode(MODES.MOUSE);
        updateMap();
        return true;
      } catch {
        errorPopUp("Erreur lors de l'enregistrement de la mesure");
        return false;
      }
    }

    // Géométries classiques
    const isCreation = editingShape.id === "temp-creation";
    const minPoints =
      editingShape.type === MODES.POLYGON
        ? 3
        : editingShape.type === MODES.LINE
        ? 2
        : 1;

    if (
      (editingShape.type === MODES.POLYGON ||
        editingShape.type === MODES.LINE) &&
      editingShape.coordinates.length < minPoints
    ) {
      errorPopUp(
        editingShape.type === MODES.POLYGON
          ? `Un polygone doit avoir au moins 3 points.`
          : `Une ligne doit avoir au moins 2 points.`,
        "Impossible",
        "warning"
      );
      return false;
    }

    try {
      const geometricData = {
        coordinates: editingShape.coordinates,
        style: {
          color: finalOptions.fillColor,
          weight: 3,
          opacity: 0.8,
          fill: editingShape.type === MODES.POLYGON,
          fillColor:
            editingShape.type === MODES.POLYGON
              ? finalOptions.fillColor
              : "transparent",
          fillOpacity: editingShape.type === MODES.POLYGON ? 0.3 : 0,
        },
      };

      const payload = {
        type: editingShape.type,
        title: finalOptions.title,
        comment: finalOptions.comment,
        projectId: project.id,
        data: geometricData,
      };

      if (isCreation) {
        await create_geometrie(payload);
      } else {
        await update_geometrie(editingShape.id, payload);
      }

      notify(
        editingShape.type === MODES.POINT
          ? "Point d'attention enregistré !"
          : "Géométrie enregistrée !"
      );
      handleClearDrawing();
      setActiveMode(MODES.MOUSE);
      updateMap();
      return true;
    } catch {
      errorPopUp("Échec de l'enregistrement.");
      return false;
    }
  };

  const handleDeleteMeasure = async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Valider",
    });
    if (result.isConfirmed) {
      try {
        await delete_measure(id);
        updateMap();
        notify("Supprimé !");
      } catch {
        errorPopUp("Erreur suppression.");
      }
    }
  };

  const handleDeleteGeometry = async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Valider",
    });
    if (result.isConfirmed) {
      try {
        await delete_geometrie(id);
        updateMap();
        notify("Géométrie supprimée !");
      } catch {
        errorPopUp("Erreur suppression.");
      }
    }
  };

  const handleStartEditing = (shape, geometricData) => {
    const isPath = !!shape.startDate;
    const isPoint = shape.type === MODES.POINT;

    // Pour un point, les coordonnées sont [lat, lng]
    // Pour une ligne/polygone, les coordonnées sont [[lat1, lng1], [lat2, lng2], ...]
    const coordinates = isPoint
      ? Array.isArray(geometricData.coordinates)
        ? geometricData.coordinates
        : [geometricData.coordinates.x, geometricData.coordinates.y]
      : geometricData.coordinates;

    setEditingShape({
      id: shape.id,
      type: shape.type,
      isPath,
      title: shape.title || "",
      comment: shape.comment || "",
      fillColor: geometricData.style?.color || "#3388ff",
      coordinates: coordinates,
      pathData: isPath
        ? {
            startDate: formatDateForInput(shape.startDate),
            slowestSpeed: shape.slowestSpeed,
            fastestSpeed: shape.fastestSpeed,
            title: shape.title,
            comment: shape.comment,
          }
        : null,
    });
    setActiveMode(MODES.EDIT);
  };

  const handleModeChange = (newMode) => {
    handleClearDrawing();
    setActiveMode(newMode);
  };

  const handleUpdateShape = (updates) => {
    setEditingShape((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  useEffect(() => {
    if (hideToolbox) {
      handleModeChange(MODES.MOUSE);
    }
  }, [hideToolbox]);

  return (
    <div className="relative h-full w-full">
      {!hideToolbox && (
        <ToolBox
          project={project}
          activeMode={activeMode}
          onSetMode={handleModeChange}
          editingShape={editingShape}
          onValidateDrawing={handleValidateDrawing}
          onClearDrawing={handleClearDrawing}
          onUpdateShape={handleUpdateShape}
          onColorChange={setTempColor}
          equipments={equipments}
          selectedEquipment={currentSelectedEquipment}
          setSelectedEquipment={handleEquipmentChange}
          isEditingMeasure={editingShape?.type === MODES.MEASURE}
          isDrawingLine={!!editingShape}
        />
      )}

      <ProjectHeader project={project} />

      <SearchBar
        onLocationSelect={setSearchedLocation}
        setMarkerPosition={setMarkerPosition}
        isSidebarOpen={isSidebarOpen}
      />

      <MapContainer
        center={[48.5839, 7.7455]}
        zoom={13}
        className="h-full w-full"
        renderer={L.canvas({ tolerance: 0, padding: 0.1 })}
      >
        <FlyToLocation coords={centerCoords} />
        <FlyToLocation
          coords={searchedLocation}
          markerPosition={markerPosition}
          setMarkerPosition={setMarkerPosition}
        />

        <MapClickHandler onMapClick={handleMapClick} />

        <ZoomHandler maxZoom={currentMaxZoom} />
        <PaneSetup />

        {isOnline ? (
          <HereTileLayer isOnline={true} />
        ) : (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            maxZoom={18}
            minZoom={13}
            url={`${baseUrl}/api/v1/map/{z}/{x}/{y}.png`}
          />
        )}

        <GeometryLayer
          geometries={geometries}
          editingShape={editingShape}
          activeMode={activeMode}
          handleStartEditing={handleStartEditing}
          handleDeleteGeometry={handleDeleteGeometry}
        />

        {/* Measures existantes */}
        <MeasureLayer
          activeMode={activeMode}
          visibleMeasures={measuresToDisplay}
          showMeasurePopup={showMeasurePopup}
          setHoverMeasureId={setHoverMeasureId}
          onDeleteMeasure={handleDeleteMeasure}
          onEditMeasure={handleStartEditingMeasure}
          editingMeasureId={
            editingShape?.type === MODES.MEASURE ? editingShape.id : null
          }
        />

        {/* Zones des coureurs */}
        <RunnerZoneLayer runnerZones={runnerZones} />

        <ActiveEditingLayer
          editingShape={editingShape}
          setEditingShape={setEditingShape}
        />
      </MapContainer>
    </div>
  );
}

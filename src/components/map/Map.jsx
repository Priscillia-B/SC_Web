import { useState, useRef } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  Polygon,
  Polyline,
  Tooltip,
} from "react-leaflet";
import Swal from "sweetalert2";
import { baseUrl } from "../../../apiUrl.js";
import {
  create_geometrie,
  delete_geometrie,
  update_geometrie,
} from "../../api/geometrieApi.js";
import { create_measure, delete_measure } from "../../api/measuresApi.js";
import { ICONS } from "../../utils/constant.js";
import {
  MapClickMeasureHandler,
  GetPolygonStyle,
  FlyToLocation,
} from "../../utils/mapTools.jsx";
import MeasurePopUp from "../measures/MeasurePopUp.jsx";
import question_icon from "../../assets/circle-question-regular-full.svg";
import plot_image from "../../assets/plot.svg";
import DrawingHandler from "./DrawingHandler.jsx";
import ToolBox from "./ToolBox.jsx";
import EditableGeometry from "./EditableGeometry.jsx";
import { GeometryForm } from "./GeometryForm.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";
import SearchBar from "./SearchBar.jsx";
import { formatDateToDisplay } from "../../utils/conversion.js";

const MODES = {
  MOUSE: "mouse",
  MEASURE: "measure",
  TRASH: "trash",
  POLYGON: "polygon",
  LINE: "line",
  EDIT: "edit",
};

export default function Map({
  project,
  centerCoords,
  equipments,
  updateMap,
  setHoverMeasureId,
  measures,
  hideToolbox = false,
}) {
  const [activeMode, setActiveMode] = useState(MODES.MOUSE);
  const [drawingProps, setDrawingProps] = useState(null);
  const drawingRef = useRef(null);
  const [editingShape, setEditingShape] = useState(null);
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);

  const showMeasurePopup = MeasurePopUp(equipments, updateMap, project.id);
  const geometries = project?.geometries || [];
  const measuresToDisplay = measures ?? project.securityMeasures ?? [];

  /////// Gestion des actions ///////

  const handleAddMeasure = async (lat, lng) => {
    try {
      // CORRECTION : On envoie un objet { x, y } dans pos
      await create_measure({ 
        pos: { x: lat, y: lng }, 
        projectId: project.id 
      });
      updateMap();
      notify("Point à sécuriser ajouté !");
    } catch {
      errorPopUp("Échec de l'enregistrement.");
    }
  };

  const handleDeleteMeasure = async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Valider",
      cancelButtonText: "Annuler",
    });

    if (result.isConfirmed) {
      try {
        await delete_measure(id);
        updateMap();
        notify("Point à sécuriser supprimé !");
      } catch {
        errorPopUp("Impossible de supprimer.");
      }
    }
  };

  const handleAddGeometry = async (shapeData, options) => {
    try {
      const geometricData = {
        coordinates: shapeData.coordinates,
        style: {
          fillColor: options.fillColor,
          color: options.fillColor,
          weight: 3,
          opacity: 0.8,
          fillOpacity: shapeData.shapeType === "polygon" ? 0.3 : 0,
        },
      };

      await create_geometrie({
        type: shapeData.shapeType,
        comment: options.name,
        projectId: project.id,
        data: geometricData,
      });

      updateMap();
      notify("Géométrie ajoutée !");
      handleClearDrawing();
    } catch {
      errorPopUp("Échec de l'enregistrement.");
    }
  };

  const handleDeleteGeometry = async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ?",
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Valider",
      cancelButtonText: "Annuler",
    });

    if (result.isConfirmed) {
      try {
        await delete_geometrie(id);
        updateMap();
        notify("Géométrie supprimée !");
      } catch {
        errorPopUp("Impossible de supprimer.");
      }
    }
  };

  const handleSaveEdit = async () => {
    if (!editingShape) return;
    const formValues = await GeometryForm({
      title: "Modifier la zone",
      defaultName: editingShape.comment,
      defaultColor: editingShape.fillColor,
    });

    if (formValues) {
      const geometricData = {
        coordinates: editingShape.coordinates,
        style: {
          fillColor: formValues.fillColor,
          color: formValues.fillColor,
          weight: 3,
          opacity: 0.8,
          fillOpacity: editingShape.type === "polygon" ? 0.3 : 0,
        },
      };

      const data = {
        type: editingShape.type,
        comment: formValues.name,
        projectId: project.id,
        data: geometricData,
      };

      try {
        await update_geometrie(editingShape.id, data);
        updateMap();
        notify("Géométrie modifiée !");
        setEditingShape(null);
      } catch (e) {
        console.error(e);
        errorPopUp("Mise à jour échouée.");
      }
    }
  };

  /////// Gestion de l'état de la carte ///////

  const handleClearDrawing = () => {
    if (drawingRef.current?.handleCancelAndReset) {
      drawingRef.current.handleCancelAndReset();
    }
  };

  const handleStartEditing = (shape, geometricData) => {
    setEditingShape({
      id: shape.id,
      type: shape.type,
      comment: shape.comment || "",
      fillColor: geometricData.style?.fillColor || "blue",
      coordinates: geometricData.coordinates,
    });
    setActiveMode(MODES.EDIT);
    handleClearDrawing();
  };

  const handleModeChange = (newMode) => {
    if (activeMode !== MODES.MOUSE) {
      handleClearDrawing();
      setEditingShape(null);
    }

    setActiveMode(newMode);

    if (newMode === MODES.POLYGON || newMode === MODES.LINE) {
      setDrawingProps({ shapeType: newMode });
    }
  };

  const handleValidateDrawing = (finalOptions) => {
    if (activeMode === MODES.EDIT) {
      handleSaveEdit();
      return true;
    }
    if (!drawingRef.current) return false;
    return finalOptions
      ? drawingRef.current.handleSaveAndReset(finalOptions)
      : drawingRef.current.getDrawnShapeData();
  };

  const getIcon = (measure) =>
    new L.Icon({
      iconUrl: measure?.equipment
        ? ICONS[measure.equipment?.name] || plot_image
        : question_icon,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

  return (
    <div className="relative h-full w-full">
      {!hideToolbox && (
        <ToolBox
          activeMode={activeMode}
          onSetMode={handleModeChange}
          onValidateDrawing={handleValidateDrawing}
          onSaveGeometry={handleAddGeometry}
          onClearDrawing={() => {
            if (activeMode === MODES.EDIT) setEditingShape(null);
            else handleClearDrawing();
          }}
        />
      )}

      <div className="absolute top-4 left-20 z-1000 bg-white px-6 py-3.5 rounded-3xl shadow-md border border-gray-200">
        <h1 className="font-bold text-gray-900 text-base leading-tight mb-1">
          {project?.name}
        </h1>
        <p className="text-xs text-gray-600 leading-relaxed">
          Date de début : {formatDateToDisplay(project?.beginsAt)}
        </p>
        <p className="text-xs text-gray-600 leading-relaxed">
          Date de fin : {formatDateToDisplay(project?.endsAt)}
        </p>
      </div>

      <SearchBar
        onLocationSelect={(loc) => setSearchedLocation(loc)}
        setMarkerPosition={setMarkerPosition}
      />

      <MapContainer
        center={[48.5839, 7.7455]}
        zoom={14}
        className="h-full w-full"
        renderer={L.canvas({ tolerance: 0 })}
      >
        <FlyToLocation coords={centerCoords} />
        <FlyToLocation
          coords={searchedLocation}
          markerPosition={markerPosition}
          setMarkerPosition={setMarkerPosition}
        />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={18}
          minZoom={13}
          url={`${baseUrl}/api/v1/map/{z}/{x}/{y}.png`}
        />

        <DrawingHandler
          ref={drawingRef}
          isDrawing={activeMode === MODES.POLYGON || activeMode === MODES.LINE}
          drawingProps={drawingProps}
          onSavePolygon={handleAddGeometry}
          onStopDrawing={handleClearDrawing}
        />

        <MapClickMeasureHandler
          isAddingMeasure={activeMode === MODES.MEASURE}
          onMeasureClick={handleAddMeasure}
        />

        {/* Mesures */}
        {measuresToDisplay.map((m) => {
          if (!m.pos || typeof m.pos.x === "undefined" || typeof m.pos.y === "undefined") {
            return null;
          }

          return (
            <Marker
              key={m.id}
              // Transformation de l'objet {x,y} en tableau [x,y] pour Leaflet
              position={[m.pos.x, m.pos.y]} 
              icon={getIcon(m)}
              eventHandlers={{
                click: () => {
                  (activeMode === MODES.MOUSE ||
                    activeMode === MODES.EDIT ||
                    activeMode === MODES.MEASURE) &&
                    showMeasurePopup(m.id),
                    activeMode === MODES.TRASH && handleDeleteMeasure(m.id);
                },
                mouseover: () => setHoverMeasureId(m.id),
                mouseout: () => setHoverMeasureId(null),
              }}
            />
          );
        })}

        {/* Géométries */}
        {geometries.map((shape) => {
          if (activeMode === MODES.EDIT && editingShape?.id === shape.id) {
            return (
              <EditableGeometry
                key={shape.id}
                shape={shape}
                tempCoordinates={editingShape.coordinates}
                onUpdatePoints={(newCoords) =>
                  setEditingShape((prev) => ({
                    ...prev,
                    coordinates: newCoords,
                  }))
                }
              />
            );
          }

          const data = shape.data;
          if (!data?.coordinates) return null;

          const ShapeComp = shape.type === "line" ? Polyline : Polygon;

          return (
            <ShapeComp
              key={shape.id}
              pathOptions={GetPolygonStyle(data)}
              positions={data.coordinates}
              eventHandlers={{
                click: () => {
                  if (activeMode === MODES.EDIT) {
                    handleStartEditing(shape, data);
                  }
                  if (activeMode === MODES.TRASH) {
                    handleDeleteGeometry(shape.id);
                  }
                },
              }}
            >
              {shape.comment && (
                <Tooltip direction="top" opacity={0.9} permanent={false}>
                  {shape.comment}
                </Tooltip>
              )}
            </ShapeComp>
          );
        })}
      </MapContainer>
    </div>
  );
}
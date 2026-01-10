import React, { useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Polyline,
  Tooltip,
  Marker,
} from "react-leaflet";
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
import { GetPolygonStyle, FlyToLocation } from "../../utils/mapTools.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";
import { formatDateToDisplay } from "../../utils/conversion.js";
import MapClickHandler from "./MapClickHandler.jsx";
import ToolBox from "./toolbox/ToolBox.jsx";
import EditableGeometry from "./EditableGeometry.jsx";
import SearchBar from "./SearchBar.jsx";
import MeasureLayer from "./MeasureLayer";
import MeasurePopUp from "../measures/MeasurePopUp.jsx";
import { useMeasureManager } from "../../hooks/useMeasureManager.js";
import { useEquipmentLogic } from "../../hooks/useEquipmentLogic.js";

const MODES = {
  MOUSE: "mouse",
  MEASURE: "measure",
  TRASH: "trash",
  POLYGON: "polygon",
  LINE: "line",
  POINT: "point",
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
  isSidebarOpen = true,
}) {
  const [activeMode, setActiveMode] = useState(MODES.MOUSE);
  const [editingShape, setEditingShape] = useState(null);
  const [tempColor, setTempColor] = useState("#3388ff");

  // Navigation state
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);

  const showMeasurePopup = MeasurePopUp(updateMap, project.id);
  const geometries = project?.geometries || [];
  const measuresToDisplay = measures ?? project.securityMeasures ?? [];

  // Hook pour la gestion des measures
  const measureManager = useMeasureManager(
    project,
    equipments,
    updateMap,
    activeMode
  );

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

    // Géométries classiques
    if (
      activeMode === MODES.POLYGON ||
      activeMode === MODES.LINE ||
      activeMode === MODES.POINT
    ) {
      if (
        !editingShape ||
        editingShape.id !== "temp-creation" ||
        activeMode === MODES.POINT
      ) {
        setEditingShape({
          id: "temp-creation",
          type: activeMode,
          coordinates: activeMode === MODES.POINT ? [lat, lng] : [[lat, lng]],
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
    if (activeMode === MODES.MEASURE && currentSelectedEquipment) {
      if (currentSelectedEquipment.isPolyline) {
        // Ligne
        if (!editingShape || editingShape.id !== "temp-measure") {
          setEditingShape({
            id: "temp-measure",
            type: "measure",
            equipmentId: currentSelectedEquipment.id,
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
          type: "measure",
          equipmentId: currentSelectedEquipment.id,
          isPolyline: false,
          coordinates: [lat, lng],
        });
      }
    }
  };

  // Validation et sauvegarde dessin
  const handleValidateDrawing = async (finalOptions) => {
    if (!editingShape) return false;

    // Measure
    if (editingShape.type === "measure") {
      const isCreation = editingShape.id === "temp-measure";
      const eqId = currentSelectedEquipment?.id || editingShape.equipmentId;

      // Préparation des coordonnées {x, y} pour le back
      let posToSave;
      if (editingShape.isPolyline) {
        if (editingShape.coordinates.length < 2) {
          errorPopUp("La ligne doit avoir au moins 2 points.");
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
        if (isCreation) {
          await create_measure({
            pos: posToSave,
            projectId: project.id,
            equipmentId: eqId,
            poseAt: project.beginsAt,
            deposeAt: project.endsAt,
          });
        } else {
          await update_measures(editingShape.id, {
            pos: posToSave,
            equipmentId: eqId,
          });
        }
        notify(isCreation ? "Points à sécuriser ajoutée !" : "Points à sécuriser modifiée !");
        updateMap();
        handleClearDrawing();
        return true;
      } catch {
        errorPopUp("Erreur lors de l'enregistrement");
        return false;
      }
    }

    // Géométrie
    const isCreation = editingShape.id === "temp-creation";
    const minPoints =
      editingShape.type === "polygon" ? 3 : editingShape.type === "line" ? 2 : 1;

    if (
      (editingShape.type === "polygon" || editingShape.type === "line") &&
      editingShape.coordinates.length < minPoints
    ) {
      errorPopUp(
        `Il faut au moins ${minPoints} points.`,
        "Incomplet",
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
          fill: editingShape.type === "polygon",
          fillColor:
            editingShape.type === "polygon"
              ? finalOptions.fillColor
              : "transparent",
          fillOpacity: editingShape.type === "polygon" ? 0.3 : 0,
        },
      };

      if (isCreation) {
        await create_geometrie({
          type: editingShape.type,
          comment: finalOptions.name,
          projectId: project.id,
          data: geometricData,
        });
      } else {
        await update_geometrie(editingShape.id, {
          type: editingShape.type,
          comment: finalOptions.name,
          projectId: project.id,
          data: geometricData,
        });
      }

      if (editingShape.type === "point") {
        notify(
          isCreation
            ? "Point d'attention ajouté !"
            : "Point d'attention modifié !"
        );
      } else {
        notify(isCreation ? "Géométrie ajoutée !" : "Géométrie modifiée !");
      }

      updateMap();
      handleClearDrawing();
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
        errorPopUp("Erreur lors de la suppression.");
      }
    }
  };

  const handleDeleteGeometry = async (id) => {
    const result = await Swal.fire({
      title: "Supprimer ?",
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
        errorPopUp("Erreur lors de la suppression.");
      }
    }
  };

  const handleStartEditing = (shape, geometricData) => {
    // Si fillColor est "transparent" (cas des points d'attention), on prend la couleur du contour
    const isTransparentFill = geometricData.style?.fillColor === "transparent";

    const actualColor =
      shape.type === "line" || isTransparentFill
        ? geometricData.style?.color
        : geometricData.style?.fillColor || geometricData.style?.color;

    setEditingShape({
      id: shape.id,
      type: shape.type,
      comment: shape.comment || "",
      fillColor: actualColor || "#3388ff",
      coordinates: geometricData.coordinates,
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

  return (
    <div className="relative h-full w-full">
      {!hideToolbox && (
        <ToolBox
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
          isEditingMeasure={editingShape?.type === "measure"}
          isDrawingLine={!!editingShape}
        />
      )}

      <div className="absolute top-4 left-20 z-1000 bg-white px-6 py-3.5 rounded-3xl shadow-md border border-gray-200">
        <h1 className="font-bold text-gray-900 text-base leading-tight mb-1">
          {project?.name}
        </h1>
        <p className="text-xs text-gray-600 leading-relaxed">
          Du {formatDateToDisplay(project?.beginsAt)} au{" "}
          {formatDateToDisplay(project?.endsAt)}
        </p>
      </div>

      <SearchBar
        onLocationSelect={(loc) => setSearchedLocation(loc)}
        setMarkerPosition={setMarkerPosition}
        isSidebarOpen={isSidebarOpen}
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

        <MapClickHandler onMapClick={handleMapClick} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          maxZoom={18}
          minZoom={13}
          url={`${baseUrl}/api/v1/map/{z}/{x}/{y}.png`}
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
            editingShape?.type === "measure" ? editingShape.id : null
          }
        />

        {/* Elément en cours d'étiqion/création */}
        {editingShape &&
          (editingShape.isPolyline ||
          (editingShape.type !== "measure" &&
            editingShape.type !== MODES.POINT) ? (
            /* Lignes, Polygones, Measures linéaires */
            <EditableGeometry
              key={editingShape.id}
              shape={editingShape}
              tempCoordinates={editingShape.coordinates}
              onUpdatePoints={(newCoords) =>
                setEditingShape((prev) => ({
                  ...prev,
                  coordinates: newCoords,
                }))
              }
            />
          ) : (
            /* Point de measure unique */
            <Marker
              key={editingShape.id}
              position={editingShape.coordinates}
              draggable={true}
              zIndexOffset={1000}
              icon={
                editingShape.type === MODES.POINT
                  ? new L.DivIcon({
                      className: "", 
                      html: `<div class="w-6 h-6 ring-2 ring-blue-500 ring-offset-1 text-white font-bold rounded-full shadow-xl flex items-center justify-center border-2 border-white text-sm" style="background-color: ${
                        editingShape.fillColor || "#ef4444"
                      }; transform: translate(-50%, -50%);">!</div>`,
                      iconSize: [0, 0], 
                      iconAnchor: [0, 0], 
                    })
                  : new L.DivIcon({
                      className:
                        "bg-white border-2 border-blue-600 rounded-full shadow-lg cursor-move",
                      iconSize: [16, 16],
                      iconAnchor: [8, 8],
                    })
              }
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  setEditingShape((prev) => ({
                    ...prev,
                    coordinates: [lat, lng],
                  }));
                },
              }}
            />
          ))}

        {/* Géométries existantes */}
        {geometries.map((shape) => {
          if (editingShape?.id === shape.id) return null;

          const data = shape.data;
          if (!data?.coordinates) return null;

          if (shape.type === MODES.POINT) {
            return (
              <Marker
                key={shape.id}
                position={data.coordinates}
                icon={
                  new L.DivIcon({
                    className: "",
                    html: `<div class="w-6 h-6 text-white font-bold rounded-full shadow-lg flex items-center justify-center border-2 border-white text-sm" style="background-color: ${
                      data.style?.color || "#ef4444"
                    }; transform: translate(-50%, -50%);">!</div>`,
                    iconSize: [0, 0],
                    iconAnchor: [0, 0],
                  })
                }
                eventHandlers={{
                  click: (e) => {
                    L.DomEvent.stopPropagation(e);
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
                  <Tooltip direction="top" opacity={0.9}>
                    {shape.comment}
                  </Tooltip>
                )}
              </Marker>
            );
          }

          const ShapeComp = shape.type === "line" ? Polyline : Polygon;

          return (
            <ShapeComp
              key={shape.id}
              pathOptions={GetPolygonStyle(data)}
              positions={data.coordinates}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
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
                <Tooltip direction="top" opacity={0.9}>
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

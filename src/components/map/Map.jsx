import { useState, useRef } from "react";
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
import { delete_measure, update_measures } from "../../api/measuresApi.js";
import { GetPolygonStyle, FlyToLocation } from "../../utils/mapTools.jsx";
import MeasurePopUp from "../measures/MeasurePopUp.jsx";
import DrawingHandler from "./DrawingHandler.jsx";
import ToolBox from "./ToolBox.jsx";
import EditableGeometry from "./EditableGeometry.jsx";
import { GeometryForm } from "./GeometryForm.jsx";
import { errorPopUp, notify } from "../../utils/notify.js";
import SearchBar from "./SearchBar.jsx";
import { formatDateToDisplay } from "../../utils/conversion.js";
import { useMeasureManager } from "../../hooks/useMeasureManager.js";
import { useEquipmentLogic } from "../../hooks/useEquipmentLogic.js";
import MeasureLayer from "./MeasureLayer";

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

  // Géométries
  const [drawingProps, setDrawingProps] = useState(null);
  const drawingRef = useRef(null);
  const [editingShape, setEditingShape] = useState(null);

  // Navigation
  const [searchedLocation, setSearchedLocation] = useState(null);
  const [markerPosition, setMarkerPosition] = useState(null);

  const showMeasurePopup = MeasurePopUp(updateMap, project.id);
  const geometries = project?.geometries || [];
  const measuresToDisplay = measures ?? project.securityMeasures ?? [];

  // Gestion des measures (Création)
  const measureManager = useMeasureManager(
    project,
    equipments,
    updateMap,
    activeMode
  );

  // Nettoyage du dessin en cours
  const handleClearDrawing = () => {
    if (drawingRef.current?.handleCancelAndReset) {
      drawingRef.current.handleCancelAndReset();
    }
  };

  // Gestion des équipements (édition d'une measure)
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

  /////// Gestion des actions (Mesures et Géométries) ///////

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
      measureManager.cancelLine();
    }

    setActiveMode(newMode);

    if (newMode === MODES.POLYGON || newMode === MODES.LINE) {
      setDrawingProps({ shapeType: newMode });
    }
  };

  const handleValidateDrawing = async (finalOptions) => {
    // Validation d'une édition en cours
    if (activeMode === MODES.EDIT && editingShape) {
      // Measure
      if (editingShape.type === "measure") {
        try {
          let newPos;

          // Formatage pour le back selon le type actuel (Ligne ou Point)
          if (editingShape.isPolyline) {
            // Ligne : {[x, y],[x1, x2]}
            newPos = editingShape.coordinates.map((p) => ({
              x: p[0] || p.lat,
              y: p[1] || p.lng,
            }));
          } else {
            // Point : {x, y}
            newPos = {
              x: editingShape.coordinates[0] || editingShape.coordinates.lat,
              y: editingShape.coordinates[1] || editingShape.coordinates.lng,
            };
          }

          await update_measures(editingShape.id, {
            pos: newPos,
            equipmentId: editingShape.equipmentId,
          });

          updateMap();
          notify("Point à sécuriser mis à jour !");
          setEditingShape(null);
          return true;
        } catch (e) {
          console.error(e);
          errorPopUp("Erreur lors de la modification du tracé");
          return false;
        }
      }

      // Géométrie
      else {
        handleSaveEdit();
        return true;
      }
    }

    // Création nouvelle Géométrie
    if (!drawingRef.current) return false;
    return finalOptions
      ? drawingRef.current.handleSaveAndReset(finalOptions)
      : drawingRef.current.getDrawnShapeData();
  };

  return (
    <div className="relative h-full w-full">
      {!hideToolbox && (
        <ToolBox
          activeMode={activeMode}
          onSetMode={handleModeChange}
          // Géométries
          onValidateDrawing={handleValidateDrawing}
          onSaveGeometry={handleAddGeometry}
          onClearDrawing={() => {
            if (activeMode === MODES.EDIT) setEditingShape(null);
            else handleClearDrawing();
          }}
          // Mesures
          equipments={equipments}
          selectedEquipment={currentSelectedEquipment}
          setSelectedEquipment={handleEquipmentChange}
          isEditingMeasure={
            activeMode === MODES.EDIT && editingShape?.type === "measure"
          }
          isDrawingLine={measureManager.tempLineCoords.length > 0}
          onValidateMeasureLine={measureManager.validateLine}
          onCancelMeasureLine={measureManager.cancelLine}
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

        {/* Gestion des measures */}
        <MeasureLayer
          activeMode={activeMode}
          visibleMeasures={measuresToDisplay}
          selectedEquipment={measureManager.selectedEquipment}
          tempLineCoords={measureManager.tempLineCoords}
          onAddSinglePoint={measureManager.addSinglePoint}
          onAddLinePoint={measureManager.addLinePoint}
          showMeasurePopup={showMeasurePopup}
          setHoverMeasureId={setHoverMeasureId}
          onDeleteMeasure={handleDeleteMeasure}
          onEditMeasure={handleStartEditingMeasure}
          editingMeasureId={
            editingShape?.type === "measure" ? editingShape.id : null
          }
        />

        {activeMode === MODES.EDIT && editingShape?.type === "measure" && (
          <>
            {editingShape.isPolyline ? (
              // Ligne
              <EditableGeometry
                key={`edit-measure-line-${editingShape.id}`}
                shape={{ type: "line" }}
                tempCoordinates={editingShape.coordinates}
                onUpdatePoints={(newCoords) =>
                  setEditingShape((prev) => ({
                    ...prev,
                    coordinates: newCoords,
                  }))
                }
              />
            ) : (
              // Point
              <Marker
                key={`edit-measure-point-${editingShape.id}`}
                position={editingShape.coordinates}
                draggable={true}
                zIndexOffset={1000}
                icon={
                  new L.DivIcon({
                    className:
                      "bg-white border-2 border-blue-500 rounded-full cursor-pointer",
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
            )}
          </>
        )}

        {/* Gestion des géométries */}
        <DrawingHandler
          ref={drawingRef}
          isDrawing={activeMode === MODES.POLYGON || activeMode === MODES.LINE}
          drawingProps={drawingProps}
          onSavePolygon={handleAddGeometry}
          onStopDrawing={handleClearDrawing}
        />

        {geometries.map((shape) => {
          // Forme en cours d'édition ?
          if (
            activeMode === MODES.EDIT &&
            editingShape?.id === shape.id &&
            editingShape?.type !== "measure"
          ) {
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

          // Sinon affichage standard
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
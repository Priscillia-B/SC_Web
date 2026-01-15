import { Marker } from "react-leaflet";
import L from "leaflet";
import EditableGeometry from "./EditableGeometry.jsx";
import { MODES } from "../../utils/constant.js";

export default function ActiveEditingLayer({ editingShape, setEditingShape }) {
  if (!editingShape) return null;

  const isGeometry =
    editingShape.isPolyline ||
    (editingShape.type !== MODES.MEASURE && editingShape.type !== MODES.POINT);

  if (isGeometry) {
    return (
      <EditableGeometry
        key={editingShape.id}
        shape={editingShape}
        tempCoordinates={editingShape.coordinates}
        onUpdatePoints={(newCoords) =>
          setEditingShape((prev) => ({ ...prev, coordinates: newCoords }))
        }
      />
    );
  }

  // Cas Point (Measure unique ou Point d'attention)
  return (
    <Marker
      key={editingShape.id}
      position={editingShape.coordinates}
      draggable={true}
      zIndexOffset={2000}
      pane={editingShape.type === MODES.POINT ? "pointPane" : "equipmentPane"}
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
          setEditingShape((prev) => ({ ...prev, coordinates: [lat, lng] }));
        },
      }}
    />
  );
}

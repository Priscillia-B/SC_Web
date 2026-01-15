import { Marker, Polygon, Polyline } from "react-leaflet";
import L from "leaflet";
import { errorPopUp } from "../../utils/notify";
import { MODES } from "../../utils/constant";

// Points existants
const handleIcon = new L.DivIcon({
  className: "bg-white border-2 border-blue-500 rounded-full cursor-pointer",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

// Points d'ajout
const addNodeIcon = new L.DivIcon({
  className:
    "bg-black border-2 border-white rounded-full opacity-70 hover:opacity-100 cursor-pointer",
  iconSize: [11, 11],
  iconAnchor: [5, 5],
});

export default function EditableGeometry({
  shape,
  tempCoordinates,
  onUpdatePoints,
}) {
  const isPolygon = String(shape.type).toLowerCase() === MODES.POLYGON;
  const ShapeComponent = isPolygon ? Polygon : Polyline;
  const points = tempCoordinates;

  const displayColor = shape.fillColor || "black";

  // Déplacement d'un point existant
  const handleDrag = (index, e) => {
    const newLatLng = e.target.getLatLng();
    const newPoints = [...points];
    newPoints[index] = [newLatLng.lat, newLatLng.lng];
    onUpdatePoints(newPoints);
  };

  // Suppression d'un point
  const handleDeletePoint = (index) => {
    if (isPolygon && points.length <= 3) {
      errorPopUp(
        "Un polygone doit avoir au moins 3 points.",
        "Impossible",
        "warning"
      );
      return;
    }
    if (!isPolygon && points.length <= 2) {
      errorPopUp(
        "Une ligne doit avoir au moins 2 points.",
        "Impossible",
        "warning"
      );
      return;
    }

    // Garder tous les points sauf celui à l'index cliqué
    const newPoints = points.filter((_, i) => i !== index);

    onUpdatePoints(newPoints);
  };

  // Ajout d'un point
  const handleAddPoint = (indexAfter, latlng) => {
    const newPoints = [...points];
    newPoints.splice(indexAfter, 0, [latlng.lat, latlng.lng]);
    onUpdatePoints(newPoints);
  };

  // Points ajoutables
  const renderMidpoints = () => {
    if (!points || points.length < 2) return null;

    return points.map((point, i) => {
      // Si Polygone : boucle fermée
      // Si Ligne : arrêt avant la fin
      if (!isPolygon && i === points.length - 1) return null;

      const nextIndex = (i + 1) % points.length;
      const nextPoint = points[nextIndex];

      const midLat = (point[0] + nextPoint[0]) / 2;
      const midLng = (point[1] + nextPoint[1]) / 2;

      return (
        <Marker
          key={`midpoint-${i}`}
          position={[midLat, midLng]}
          icon={addNodeIcon}
          zIndexOffset={2500}
          pane="pointPane"
          eventHandlers={{
            click: (e) => {
              L.DomEvent.stopPropagation(e); // Ne pas provoquer un clic sur la map
              handleAddPoint(i + 1, { lat: midLat, lng: midLng });
            },
          }}
          opacity={0.6}
        />
      );
    });
  };

  return (
    <>
      <ShapeComponent
        key={`editable-${shape.id}-${shape.type}`}
        positions={tempCoordinates}
        pane={isPolygon ? "polygonPane" : "linePane"}
        pathOptions={{
          color: displayColor,
          dashArray: "5, 10",
          weight: 3,
          fill: isPolygon,
          fillColor: isPolygon ? displayColor : "transparent",
          fillOpacity: isPolygon ? 0.2 : 0,
          interactive: false,
        }}
      />

      {points.map((pos, idx) => (
        <Marker
          key={`handle-${idx}`}
          position={pos}
          icon={handleIcon}
          draggable={true}
          zIndexOffset={3000}
          pane="pointPane"
          eventHandlers={{
            drag: (e) => handleDrag(idx, e),
            click: (e) => {
              L.DomEvent.stopPropagation(e);
              handleDeletePoint(idx);
            },
          }}
        />
      ))}

      {renderMidpoints()}
    </>
  );
}

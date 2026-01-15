import { useMap, useMapEvents, Marker } from "react-leaflet";
import { useEffect, useRef } from "react";
import { MODES } from "../utils/constant";

// Composant qui écoute les événements de clic sur la carte
// et déclenche l'ajout d'une measure si le mode est actif.
export const MapClickMeasureHandler = ({
  isAddingMeasure,
  selectedEquipment,
  onAddPoint,
  onAddLinePoint,
}) => {
  useMapEvents({
    click(e) {
      if (!isAddingMeasure || !selectedEquipment) return;
      const { lat, lng } = e.latlng;

      if (selectedEquipment.isPolyline) {
        // Mode ligne
        onAddLinePoint({ x: lat, y: lng });
      } else {
        // Mode point
        onAddPoint({ x: lat, y: lng });
      }
    },
  });
  return null;
};

// Centre la vue de la carte sur de nouvelles coordonnées.
export function FlyToLocation({ coords, markerPosition, setMarkerPosition }) {
  const map = useMap();
  const isMounted = useRef(false);

  useEffect(() => {
    const firstRender = !isMounted.current;
    isMounted.current = true;

    if (!coords) return;
    if (firstRender) return;

    if (coords.lat !== undefined && coords.lng !== undefined) {
      map.flyTo([coords.lat, coords.lng], 18, {
        duration: 1.5,
      });
      if (setMarkerPosition) setMarkerPosition([coords.lat, coords.lng]);
    } else if (Array.isArray(coords)) {
      map.flyTo(coords, 18, {
        duration: 0.8,
      });
    }
  }, [coords, map, setMarkerPosition]);

  return markerPosition ? <Marker position={markerPosition} /> : null;
}

// Détermine le style de tracé Leaflet pour une forme géométrique donnée.
export function GetPolygonStyle(shape) {
  const style = shape.style || shape.data?.style;

  if (style) {
    return {
      color: style.color,
      weight: style.weight,
      opacity: style.opacity,
      fillColor: style.fillColor,
      fillOpacity: style.fillOpacity,
      fill: style.fill !== undefined ? style.fill : (shape.shapeType !== MODES.LINE),
    };
  }
  return { color: "lime", weight: 3, fillOpacity: 0.3 };
}

import { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import { useMapEvents, Polygon, Marker, useMap, Polyline } from "react-leaflet";
import L from "leaflet";

const handleIcon = new L.DivIcon({
  className: "bg-white border-2 border-blue-500 rounded-full cursor-pointer",
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

/**
 * Composant de gestion du dessin Leaflet. Il capture les clics pour créer des formes.
 * Utilise forwardRef pour exposer des fonctions de contrôle au composant parent (Map).
 */
const DrawingHandler = forwardRef(
  ({ isDrawing, drawingProps, onSavePolygon }, ref) => {
    const [latLngs, setLatLngs] = useState([]);
    const mapInstance = useMap();

    /**
     * Active/Désactive les interactions de la carte lorsque le mode dessin change.
     */
    useEffect(() => {
      if (isDrawing) {
        // Désactiver les interactions qui pourraient entrer en conflit avec le dessin
        mapInstance.dragging.disable();
        mapInstance.touchZoom.disable();
        mapInstance.doubleClickZoom.disable();
        mapInstance.scrollWheelZoom.disable();
      } else {
        // Réactiver les interactions lorsque le mode dessin est inactif
        mapInstance.dragging.enable();
        mapInstance.touchZoom.enable();
        mapInstance.doubleClickZoom.enable();
        mapInstance.scrollWheelZoom.enable();
      }
    }, [isDrawing, mapInstance]);

    /**
     * Écouteur d'événements de la carte pour capturer les clics et enregistrer les points de la forme.
     */
    useMapEvents({
      click(e) {
        if (isDrawing) {
          // Ajoute les coordonnées du clic
          setLatLngs((prevLatLngs) => [
            ...prevLatLngs,
            [e.latlng.lat, e.latlng.lng],
          ]);
        }
      },
      // Empêche le zoom au double-clic lors du dessin
      dblclick: (e) => {
        if (isDrawing) e.originalEvent.stopPropagation();
      },
    });

    /**
     * Retourne les données du dessin actuel ainsi que l'état de validation (nombre de points minimum).
     * @returns {object} Données de la forme dessinée (coordonnées, type, validité, minPoints).
     */
    const getDrawnShapeData = () => {
      const minPoints = drawingProps.shapeType === "polygon" ? 3 : 2;
      const isValid = latLngs.length >= minPoints;

      return {
        shapeType: drawingProps.shapeType,
        coordinates: latLngs,
        isValid: isValid,
        minPoints: minPoints,
      };
    };

    /**
     * Finalise la sauvegarde de la géométrie et réinitialise le dessin.
     * @param {object} finalOptions - Options finales (nom, couleur) pour la forme.
     * @returns {boolean} Toujours true si la sauvegarde est initiée.
     */
    const handleSaveAndReset = (finalOptions) => {
      onSavePolygon(
        {
          shapeType: drawingProps.shapeType,
          coordinates: latLngs,
        },
        finalOptions
      );

      setLatLngs([]);
      return true;
    };

    /**
     * Annule le dessin en cours et réinitialise les coordonnées.
     */
    const handleCancelAndReset = () => {
      setLatLngs([]);
    };

    /**
     * Expose les fonctions internes au composant parent via la réf.
     */
    useImperativeHandle(ref, () => ({
      handleSaveAndReset,
      handleCancelAndReset,
      getDrawnShapeData,
    }));

    if (!isDrawing) {
      return null;
    }

    const ShapeComponent =
      drawingProps.shapeType === "line" ? Polyline : Polygon;

    const tempColor = drawingProps.fillColor || "black";

    return (
      <>
        {latLngs.map((pos, index) => (
          <Marker key={index.toString()} position={pos} icon={handleIcon} />
        ))}

        {latLngs.length > 1 && (
          <ShapeComponent
            positions={latLngs}
            pathOptions={{
              color: tempColor,
              fillOpacity: drawingProps.shapeType === "polygon" ? 0.1 : 0,
            }}
          />
        )}
      </>
    );
  }
);

export default DrawingHandler;

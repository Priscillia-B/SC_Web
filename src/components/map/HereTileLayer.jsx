import React, { useEffect, useState, useCallback } from "react";
import { TileLayer, useMap, useMapEvents } from "react-leaflet";
import { hereApiKey } from "../../../apiKey.js";

// Fonction utilitaire : Vérifie si la vue actuelle (mapBounds) intersecte la zone du copyright (box)
const isBoxInView = (mapBounds, box) => {
  if (mapBounds.getWest() > box.east) return false;
  if (mapBounds.getEast() < box.west) return false;
  if (mapBounds.getSouth() > box.north) return false;
  if (mapBounds.getNorth() < box.south) return false;

  return true;
};

export default function HereTileLayer({ isOnline }) {
  const map = useMap();
  const [copyrightData, setCopyrightData] = useState(null);
  const [dynamicAttribution, setDynamicAttribution] = useState("&copy; HERE");
  const style = "explore.day";

  // Charger les règles de copyright depuis l'API (une seule fois)
  useEffect(() => {
    if (!isOnline) return;

    const fetchCopyrights = async () => {
      console.log("copyright");
      try {
        const url = `https://maps.hereapi.com/v3/copyright?apiKey=${hereApiKey}`;

        const res = await fetch(url);

        if (!res.ok) {
          console.warn(
            `Erreur API HERE (${res.status}) : Impossible de charger les copyrights.`
          );
          return;
        }

        const data = await res.json();
        setCopyrightData(data);
      } catch (err) {
        console.error("Erreur réseau chargement copyrights HERE:", err);
      }
    };

    fetchCopyrights();
  }, [isOnline]);

  // Fonction qui calcule le texte à afficher
  const updateAttribution = useCallback(() => {
    if (!copyrightData || !map || !isOnline) return;

    const zoom = map.getZoom();
    const bounds = map.getBounds();
    const year = new Date().getFullYear();
    const providers = new Set(); // Set évite les doublons (ex: 2x 'TomTom')

    const stylesConfig = copyrightData.resources?.base?.styles || {};

    const allCopyrights = copyrightData.copyrights || {};
    const requiredSources = stylesConfig[style] || Object.keys(allCopyrights);

    requiredSources.forEach((sourceKey) => {
      const sourceList = allCopyrights[sourceKey];
      if (!sourceList) return;

      sourceList.forEach((item) => {
        if (zoom < item.minLevel || zoom > item.maxLevel) return;
        let isVisible = true;
        if (item.boundingBoxes && item.boundingBoxes.length > 0) {
          isVisible = item.boundingBoxes.some((box) =>
            isBoxInView(bounds, box)
          );
        }

        if (isVisible) {
          providers.add(item.label);
        }
      });
    });

    const providersString = Array.from(providers).join(", ");
    const finalString = `&copy; ${year} HERE${
      providersString ? `, ${providersString}` : ""
    }`;

    setDynamicAttribution(finalString);
  }, [map, copyrightData, style, isOnline]);


  useMapEvents({
    moveend: updateAttribution,
    zoomend: updateAttribution,
  });

  useEffect(() => {
    updateAttribution();
  }, [copyrightData, updateAttribution]);


  useEffect(() => {
    if (!map || !map.attributionControl) return;

    map.attributionControl.addAttribution(dynamicAttribution);

    return () => {
      map.attributionControl.removeAttribution(dynamicAttribution);
    };
  }, [map, dynamicAttribution]);

  // Rendu du calque
  return (
    <TileLayer
      url={`https://maps.hereapi.com/v3/base/mc/{z}/{x}/{y}/png8?style=${style}&features=pois:disabled&apiKey=${hereApiKey}`}
      maxZoom={20}
      minZoom={2}
    />
  );
}

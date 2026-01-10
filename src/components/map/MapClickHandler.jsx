// À ajouter dans Map.jsx ou dans un fichier séparé
import { useMapEvents } from "react-leaflet";

export default function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    },
  });
  return null;
}
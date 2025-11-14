import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { get_measures } from "../api.js";
import { useEffect, useState } from "react";
import reactIcon from "../assets/car.svg";

export default function Map({ projectId }) {
  const [measures, setMeasures] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_measures();
        const filtered = res.filter((m) => m.projectId === projectId);
        setMeasures(filtered);
      } catch (error) {
        console.error("Erreur lors du chargement des mesures :", error);
      }
    };

    loadData();
    console.log(measures);
  }, [projectId]);

  //test pour le marker custom

  const customIcon = new L.Icon({
    iconUrl: reactIcon,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  return (
    <MapContainer
      center={[48.5839, 7.7455]}
      zoom={18}
      
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" // carte de base avec tous les commerces dessus (version en ligne)
      />

          {/* <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      /> carte plus claire sans toutes les infos dessus
    */}

        {/* <TileLayer
        attribution='&copy; Humanitarian OpenStreetMap Team'
        url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
      />
      Autre type de carte
      */}
      {measures &&
        measures.map((measure) => (
          <Marker
            key={measure.id}
            position={[measure.posX, measure.posY]}
            icon={customIcon}
          > 
          {/* Pour tester */}
            <Popup> 
              <strong>Project ID:</strong> {measure.projectId} <br />
              <strong>Equipment Count:</strong> {measure.equipmentCount}
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}

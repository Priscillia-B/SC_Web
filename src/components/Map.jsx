import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { get_measures } from "../api.js";
import { useEffect, useState } from "react";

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
  }, []);

  return (
    <MapContainer
      center={[48.5839, 7.7455]}
      zoom={18}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {measures &&
        measures.map((measure) => (
          <Marker key={measure.id} position={[measure.posX, measure.posY]}>
            <Popup>
              <strong>Project ID:</strong> {measure.projectId} <br />
              <strong>Equipment Count:</strong> {measure.equipmentCount}
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}

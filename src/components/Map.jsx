import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { get_measures } from "../api.js";
import question_icon from "../assets/circle-question-regular-full.svg";
import blocs_icon from "../assets/cubes-solid-full.svg";
import heras_barrier_icon from "../assets/road-barrier-solid-full.svg";
import obstacles_icon from "../assets/road-spikes-solid-full.svg";
import machine_icon from "../assets/snowplow-solid-full.svg";
import slide from "../assets/ticket-simple-solid-full.svg";
import vauban_barrier_icon from "../assets/xmarks-lines-solid-full.svg";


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
  const getMeasureIcon = (measure) => {
    let iconUrl;
    if (measure) {
      console.log("Measure name:", measure.equipment?.name);
      iconUrl = Icons[measure.equipment?.name] || question_icon;
    }
    const customIcon = new L.Icon({
      iconUrl: iconUrl,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
    return customIcon;
  };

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

      {measures &&
        measures.map((measure) => (
          <Marker
            key={measure.id}
            position={[measure.posX, measure.posY]}
            icon={getMeasureIcon(measure)}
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


const Icons = Object.freeze({
  "Glissières béton armé (GBA)": slide,
  "Barrières Vauban": vauban_barrier_icon,
  "Barrières Héras": heras_barrier_icon,
  "Engins de blocage": machine_icon,
  "Blocs de béton": blocs_icon,
  "Obstacles": obstacles_icon,
});

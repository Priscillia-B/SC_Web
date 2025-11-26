import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import question_icon from "../assets/circle-question-regular-full.svg";
import blocs_icon from "../assets/cubes-solid-full.svg";
import heras_barrier_icon from "../assets/road-barrier-solid-full.svg";
import obstacles_icon from "../assets/road-spikes-solid-full.svg";
import machine_icon from "../assets/snowplow-solid-full.svg";
import slide from "../assets/ticket-simple-solid-full.svg";
import vauban_barrier_icon from "../assets/xmarks-lines-solid-full.svg";
import { baseUrl } from "../../apiUrl.js";
import useMeasurePopup from "../hooks/useMeasurePopup.jsx";
import { useEffect } from "react";

function SetViewOnClick({ coords }) {
  const map = useMap();

  useEffect(() => {
    if (!coords) return;
    map.setView(coords, map.getZoom());
  }, [coords?.[0], coords?.[1], map]);

  return null;
}

export default function Map({
  measures,
  centerCoords,
  equipments,
  onMeasuresUpdated,
  setHoverMeasureId,
}) {
  const showMeasurePopup = useMeasurePopup(equipments, onMeasuresUpdated);

  //test pour le marker custom
  const getMeasureIcon = (measure) => {
    let iconUrl;
    if (measure) {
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
      zoom={14}
      className="h-full w-full"
    >
      <SetViewOnClick coords={centerCoords} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        //url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" // carte de base avec tous les commerces dessus (version en ligne)
        maxZoom={17}
        minZoom={13}
        url={`${baseUrl}/api/v1/map/{z}/{x}/{y}.png`}
      />

      {measures &&
        measures.map((measure) => (
          <Marker
            key={measure.id}
            position={[measure.posX, measure.posY]}
            icon={getMeasureIcon(measure)}
            eventHandlers={{
              click: () => {
                showMeasurePopup(measure.id);
              },
              mouseover: () => {
                setHoverMeasureId(measure.id);
              },
              mouseout: () => {
                setHoverMeasureId(null);
              },
            }}
          ></Marker>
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
  Obstacles: obstacles_icon,
});

import React from "react";
import { Polyline, Marker } from "react-leaflet";
import L from "leaflet";

// Icône pour le premier coureur (leader)
const leaderIcon = L.divIcon({
  className: "bg-transparent",
  html: `
    <div class="flex items-center justify-center w-7 h-7 bg-green-500 border-2 border-white rounded-full shadow-lg animate-pulse">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

// Icône pour le dernier coureur
const lastRunnerIcon = L.divIcon({
  className: "bg-transparent",
  html: `
    <div class="flex items-center justify-center w-7 h-7 bg-orange-500 border-2 border-white rounded-full shadow-lg animate-pulse">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
      </svg>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

export default function RunnerZoneLayer({ runnerZones }) {
  if (!runnerZones || runnerZones.length === 0) return null;

  return (
    <>
      {runnerZones.map((zone) => {
        if (!zone.coordinates || zone.coordinates.length < 2) return null;

        const firstPoint = zone.coordinates[0];
        const lastPoint = zone.coordinates[zone.coordinates.length - 1];

        return (
          <React.Fragment key={zone.geometryId}>
            {/* Ligne représentant la zone entre le premier et le dernier coureur */}
            <Polyline
              positions={zone.coordinates}
              pathOptions={{
                color: "#10b981", 
                weight: 6,
                opacity: 0.7,
                dashArray: "10, 5",
              }}
            />

            {/* Marqueur pour le premier coureur  */}
            <Marker
              position={firstPoint}
              icon={lastRunnerIcon}
              eventHandlers={{
                click: (e) => L.DomEvent.stopPropagation(e),
              }}
            />

            {/* Marqueur pour le dernier coureur */}
            <Marker
              position={lastPoint}
              icon={leaderIcon}
              eventHandlers={{
                click: (e) => L.DomEvent.stopPropagation(e),
              }}
            />
          </React.Fragment>
        );
      })}
    </>
  );
}

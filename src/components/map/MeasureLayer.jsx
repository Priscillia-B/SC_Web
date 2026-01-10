import React, { useEffect } from "react";
import { Marker, Tooltip, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { ICONS } from "../../utils/constant";

export default function MeasureLayer({
  activeMode,
  visibleMeasures,
  showMeasurePopup,
  setHoverMeasureId,
  onDeleteMeasure,
  onEditMeasure,
  editingMeasureId,
}) {
  const mapInstance = useMap();

  // Gestion des interactions de la carte selon le mode
  useEffect(() => {
    if (!mapInstance) return;

    if (activeMode === "measure" || activeMode === "edit") {
      mapInstance.doubleClickZoom.disable();
      mapInstance.touchZoom.disable();
    } else {
      mapInstance.doubleClickZoom.enable();
      mapInstance.touchZoom.enable();
    }
  }, [activeMode, mapInstance]);

  const createCustomIcon = (measure) => {
    const iconUrl = measure?.equipment
      ? ICONS[measure.equipment?.name] || ICONS["Custom"]
      : ICONS["Default"];

    const count =
      measure.equipmentCount !== undefined ? measure.equipmentCount : 1;
    const isLine = Array.isArray(measure.pos);

    const size = 24;
    const anchorX = size / 2;
    const anchorY = isLine ? 42 : size / 2;
    const popupAnchorY = -anchorY - 2;

    return new L.DivIcon({
      className: "bg-transparent border-none",
      html: `
        <div class="relative w-6 h-6 group">
          <img 
            src="${iconUrl}" 
            class="w-full h-full object-contain drop-shadow-md"
          />
          ${
            count > -1
              ? `<span class="absolute -top-1.5 -right-2 bg-blue-600 text-white border-[1.5px] border-white rounded-full text-[10px] font-bold min-w-[16px] h-4 flex items-center justify-center px-0.5 shadow-sm z-10">
            ${count}
          </span>`
              : ""
          }
        </div>
      `,
      iconSize: [size, size],
      iconAnchor: [anchorX, anchorY],
      popupAnchor: [0, popupAnchorY],
    });
  };

  return (
    <>
      {visibleMeasures.map((m) => {
        // On cache la measure si elle est en cours d'édition (car EditableGeometry prend le relais)
        if (!m.pos || m.id === editingMeasureId) return null;

        const isLine = Array.isArray(m.pos);
        const positions = isLine
          ? m.pos.map((p) => [p.x, p.y])
          : [m.pos.x, m.pos.y];

        const markerPos = isLine ? [m.pos[0].x, m.pos[0].y] : positions;
        const title = m.title || m.equipment?.name || "Point à sécuriser";

        const eventHandlers = {
          click: (e) => {
            L.DomEvent.stopPropagation(e);
            if (activeMode === "trash") {
              onDeleteMeasure(m.id);
            } else if (activeMode === "edit") {
              onEditMeasure(m);
            } else {
              showMeasurePopup(m.id);
            }
          },
          mouseover: () => setHoverMeasureId(m.id),
          mouseout: () => setHoverMeasureId(null),
        };

        return (
          <React.Fragment key={m.id}>
            {/* Ligne */}
            {isLine && (
              <Polyline
                positions={positions}
                color="#2563eb"
                weight={4}
                opacity={0.8}
                eventHandlers={eventHandlers}
              >
                <Tooltip
                  sticky
                  className="font-semibold text-xs border-none shadow-sm text-blue-600"
                >
                  {title}
                </Tooltip>
              </Polyline>
            )}

            {/* Point unique ou début de ligne */}
            <Marker
              position={markerPos}
              icon={createCustomIcon(m)}
              eventHandlers={eventHandlers}
              zIndexOffset={100}
            >
              <Tooltip
                direction="top"
                offset={[0, isLine ? -44 : -14]}
                className="font-bold text-xs border-none shadow-md"
                opacity={1}
              >
                {title}
              </Tooltip>
            </Marker>
          </React.Fragment>
        );
      })}
    </>
  );
}

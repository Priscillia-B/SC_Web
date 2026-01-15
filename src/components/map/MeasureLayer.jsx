import React, { useEffect } from "react";
import { Marker, Tooltip, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { ICONS } from "../../utils/constant";
import { MODES } from "../../utils/constant";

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

  const isInteractive = [MODES.MOUSE, MODES.EDIT, MODES.TRASH].includes(
    activeMode
  );

  // Gestion des interactions de la carte selon le mode
  useEffect(() => {
    if (!mapInstance) return;

    if (activeMode === MODES.MEASURE || activeMode === MODES.EDIT) {
      mapInstance.doubleClickZoom.disable();
      mapInstance.touchZoom.disable();
    } else {
      mapInstance.doubleClickZoom.enable();
      mapInstance.touchZoom.enable();
    }
  }, [activeMode, mapInstance]);

  const getCenterOfLine = (points) => {
    if (!points || points.length === 0) return [0, 0];
    if (points.length === 1) return [points[0].x, points[0].y];

    const midIndex = Math.floor(points.length / 2);

    if (points.length % 2 !== 0) {
      return [points[midIndex].x, points[midIndex].y];
    } else {
      const p1 = points[midIndex - 1];
      const p2 = points[midIndex];
      return [(p1.x + p2.x) / 2, (p1.y + p2.y) / 2];
    }
  };

  const createCustomIcon = (measure, isLine) => {
    const iconUrl = measure?.equipment
      ? ICONS[measure.equipment?.name] || ICONS["Custom"]
      : ICONS["Default"];

    const count =
      measure.equipmentCount !== undefined ? measure.equipmentCount : 1;

    const size = 24;
    const anchor = size / 2;

    const offsetStyle = isLine ? "transform: translate(18px, -18px);" : "";

    return new L.DivIcon({
      className: "bg-transparent border-none",
      html: `
        <div class="relative w-6 h-6 group" style="${offsetStyle}">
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
      iconAnchor: [anchor, anchor],
      popupAnchor: [isLine ? 18 : 0, isLine ? -32 : -anchor],
    });
  };

  return (
    <>
      {visibleMeasures.map((m) => {
        if (!m.pos || m.id === editingMeasureId) return null;

        const isLine = Array.isArray(m.pos);
        const positions = isLine
          ? m.pos.map((p) => [p.x, p.y])
          : [m.pos.x, m.pos.y];

        const markerPos = isLine ? getCenterOfLine(m.pos) : positions;
        const title = m.title || m.equipment?.name || "Mesure de sécurité";

        const eventHandlers = {
          click: (e) => {
            if (!isInteractive) return;
            L.DomEvent.stopPropagation(e);
            if (activeMode === MODES.TRASH) {
              onDeleteMeasure(m.id);
            } else if (activeMode === MODES.EDIT) {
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
                interactive={isInteractive}
                eventHandlers={eventHandlers}
                zIndexOffset={1000}
                pane="equipmentPane"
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
              icon={createCustomIcon(m, isLine)}
              interactive={isInteractive}
              eventHandlers={eventHandlers}
              zIndexOffset={1000}
              pane="equipmentPane"
            >
              <Tooltip
                direction="top"
                offset={[0, -14]}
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

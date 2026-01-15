import React from "react";
import { Polygon, Polyline, Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import { GetPolygonStyle } from "../../utils/mapTools.jsx";
import { formatDateToDisplay } from "../../utils/conversion.js";
import { MODES } from "../../utils/constant.js";

const startIcon = (color) =>
  L.divIcon({
    className: "bg-transparent",
    html: `
    <div class="flex items-center justify-center w-6 h-6 bg-white border-2 rounded-full shadow-md" style="border-color: ${color}">
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="animate-pulse" style="color: ${color}; fill: ${color}22">
        <circle cx="12" cy="12" r="10"/>
      </svg>
    </div>
  `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const endIcon = (color) =>
  L.divIcon({
    className: "bg-transparent",
    html: `
    <div class="flex items-center justify-center w-6 h-6 bg-white border-2 rounded-full shadow-md" style="border-color: ${color}">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-800 fill-gray-800">
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>
      </svg>
    </div>
  `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

export default function GeometryLayer({
  geometries,
  editingShape,
  activeMode,
  handleStartEditing,
  handleDeleteGeometry,
}) {
  const isInteractive = [MODES.MOUSE, MODES.EDIT, MODES.TRASH].includes(
    activeMode
  );

  return (
    <>
      {geometries.map((shape) => {
        if (editingShape?.id === shape.id) return null;

        const data = shape.data;
        if (!data?.coordinates || data.coordinates.length === 0) return null;

        const isPath = !!shape.startDate;
        const color = data.style?.color || "#3388ff";

        // Application de l'interactivité
        const pathOptions = {
          ...GetPolygonStyle(data),
          interactive: isInteractive,
          // Force fill: false pour les lignes pour éviter les clics à l'intérieur des boucles
          ...(shape.type === MODES.LINE && { fill: false }),
        };

        // Cas Point
        if (shape.type === MODES.POINT) {
          return (
            <Marker
              key={shape.id}
              position={data.coordinates}
              interactive={isInteractive}
              zIndexOffset={1000}
              pane="pointPane"
              icon={
                new L.DivIcon({
                  className: "",
                  html: `<div class="w-6 h-6 text-white font-bold rounded-full shadow-lg flex items-center justify-center border-2 border-white text-sm" style="background-color: ${
                    data.style?.color || "#ef4444"
                  }; transform: translate(-50%, -50%);">!</div>`,
                  iconSize: [0, 0],
                  iconAnchor: [0, 0],
                })
              }
              eventHandlers={{
                click: (e) => {
                  if (!isInteractive) return;
                  L.DomEvent.stopPropagation(e);
                  if (activeMode === MODES.EDIT)
                    handleStartEditing(shape, data);
                  if (activeMode === MODES.TRASH)
                    handleDeleteGeometry(shape.id);
                },
              }}
            >
              {(shape.comment || shape.title) && (
                <Tooltip direction="top" opacity={0.9}>
                  <div className="text-center p-1 min-w-[80px] max-w-xs">
                    {shape.title && (
                      <div className="font-bold text-sm text-gray-800 mb-1 break-words">
                        {shape.title}
                      </div>
                    )}
                    {shape.comment && (
                      <div
                        className={`text-blue-700 text-xs whitespace-pre-wrap break-words ${
                          shape.title
                            ? "border-t border-gray-200 pt-1 mt-1"
                            : ""
                        }`}
                      >
                        {shape.comment}
                      </div>
                    )}
                  </div>
                </Tooltip>
              )}
            </Marker>
          );
        }

        // Cas LIGNE / POLYGONE
        const ShapeComp = shape.type === MODES.LINE ? Polyline : Polygon;

        const shouldShowTooltip = isPath || !!shape.title || !!shape.comment;

        // Convert m/h to km/h
        const slowestSpeed =
          shape.slowestSpeed !== undefined && shape.slowestSpeed !== null
            ? parseFloat(shape.slowestSpeed / 1000)
            : "--";

        const fastestSpeed =
          shape.fastestSpeed !== undefined && shape.fastestSpeed !== null
            ? parseFloat(shape.fastestSpeed / 1000)
            : "--";

        return (
          <React.Fragment key={shape.id}>
            <ShapeComp
              pathOptions={pathOptions}
              positions={data.coordinates}
              interactive={isInteractive}
              pane={shape.type === MODES.LINE ? "linePane" : "polygonPane"}
              eventHandlers={{
                click: (e) => {
                  if (!isInteractive) return;
                  L.DomEvent.stopPropagation(e);
                  if (activeMode === MODES.EDIT)
                    handleStartEditing(shape, data);
                  if (activeMode === MODES.TRASH)
                    handleDeleteGeometry(shape.id);
                },
                mouseover: (e) => {
                  if (activeMode === MODES.EDIT && shape.type === MODES.LINE) {
                    e.target.bringToFront();
                  }
                },
              }}
            >
              {shouldShowTooltip && (
                <Tooltip direction="top" opacity={0.9} sticky>
                  {isPath ? (
                    <div className="p-1 leading-relaxed min-w-[150px] max-w-xs">
                      {shape.title && (
                        <div className="font-bold text-sm text-gray-800 mb-1 break-words">
                          {shape.title}
                        </div>
                      )}

                      {shape.comment && (
                        <div className="text-blue-700 text-xs mb-1 whitespace-pre-wrap break-words border-b border-gray-200 pb-1">
                          {shape.comment}
                        </div>
                      )}

                      <div className="space-y-0.5 text-[11px]">
                        <div className="flex justify-between gap-4 text-gray-600">
                          <span className="font-semibold uppercase text-[9px]">
                            Départ
                          </span>
                          <span className="text-gray-900">
                            {formatDateToDisplay(shape.startDate, true)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 text-gray-600">
                          <span className="font-semibold uppercase text-[9px]">
                            Vit. Min
                          </span>
                          <span className="text-gray-900 font-mono">
                            {slowestSpeed} km/h
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 text-gray-600">
                          <span className="font-semibold uppercase text-[9px]">
                            Vit. Max
                          </span>
                          <span className="text-gray-900 font-mono">
                            {fastestSpeed} km/h
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-1 min-w-[80px] max-w-xs">
                      {shape.title && (
                        <div
                          className={`font-bold text-sm text-gray-800 wrap-break-word ${
                            shape.comment
                              ? "border-b border-gray-200 pb-1 mb-1"
                              : ""
                          }`}
                        >
                          {shape.title}
                        </div>
                      )}

                      {shape.comment && (
                        <div className="text-xs text-gray-600 font-medium whitespace-pre-wrap wrap-break-word text-left">
                          {shape.comment}
                        </div>
                      )}
                    </div>
                  )}
                </Tooltip>
              )}
            </ShapeComp>

            {/* Icones de parcours */}
            {isPath &&
              shape.type === MODES.LINE &&
              data.coordinates.length >= 2 && (
                <>
                  <Marker
                    position={data.coordinates[0]}
                    icon={startIcon(color)}
                    interactive={isInteractive}
                    zIndexOffset={1000}
                    pane="pointPane"
                    eventHandlers={{
                      click: (e) => L.DomEvent.stopPropagation(e),
                    }}
                  />
                  <Marker
                    position={data.coordinates[data.coordinates.length - 1]}
                    icon={endIcon(color)}
                    interactive={isInteractive}
                    zIndexOffset={1000}
                    pane="pointPane"
                    eventHandlers={{
                      click: (e) => L.DomEvent.stopPropagation(e),
                    }}
                  />
                </>
              )}
          </React.Fragment>
        );
      })}
    </>
  );
}

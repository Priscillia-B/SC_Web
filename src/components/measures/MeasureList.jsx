import MeasurePopUp from "./MeasurePopUp.jsx";
import MeasureItem from "./MeasureItem.jsx";
import { ClipboardList } from "lucide-react";

export default function MeasureList({
  measures,
  projectId,
  onMeasuresUpdated,
  setCenterCoords,
  hoverMeasureId,
  isSidebarOpen,
}) {
  const showMeasurePopup = MeasurePopUp(onMeasuresUpdated, projectId);

  return (
    <div className="h-full space-y-3 p-1 overflow-y-auto">
      {measures?.length > 0 ? (
        measures.map((measure) => (
          <MeasureItem
            key={measure.id}
            measure={measure}
            isHovered={hoverMeasureId === measure.id}
            isSidebarOpen={isSidebarOpen}
            onClick={() => showMeasurePopup(measure.id)}
            onMouseEnter={() => {
              // Sécurité de base
              if (!measure.pos) return;
              let targetPoint = null;

              // Ligne
              if (Array.isArray(measure.pos) && measure.pos.length > 0) {
                targetPoint = measure.pos[0];
              }
              // Point
              else if (
                !Array.isArray(measure.pos) &&
                typeof measure.pos === "object"
              ) {
                targetPoint = measure.pos;
              }

              if (targetPoint) {
                const lat = targetPoint.x ?? targetPoint.lat;
                const lng = targetPoint.y ?? targetPoint.lng;

                setCenterCoords([lat, lng]);
              }
            }}
          />
        ))
      ) : (
        <div className="flex flex-col items-center justify-center h-48 text-center opacity-60">
          <div className="bg-gray-100 p-4 rounded-full mb-3">
            <ClipboardList size={32} className="text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">Aucune mesure de sécurité</p>
        </div>
      )}
    </div>
  );
}
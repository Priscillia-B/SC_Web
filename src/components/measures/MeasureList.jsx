import MeasurePopUp from "./MeasurePopUp.jsx";
import MeasureItem from "./MeasureItem.jsx";
import { ClipboardList } from "lucide-react";

export default function MeasureList({
  measures,
  projectId,
  onMeasuresUpdated,
  setCenterCoords,
  equipments,
  hoverMeasureId,
}) {
  const showMeasurePopup = MeasurePopUp(
    equipments,
    onMeasuresUpdated,
    projectId
  );

  return (
    <div className="h-full space-y-3 p-1 overflow-y-auto">
      {measures?.length > 0 ? (
        measures.map((measure) => (
          <MeasureItem
            key={measure.id}
            measure={measure}
            isHovered={hoverMeasureId === measure.id}
            onClick={() => showMeasurePopup(measure.id)}
            onMouseEnter={() => {
              if (measure.pos && measure.pos.x && measure.pos.y) {
                setCenterCoords([measure.pos.x, measure.pos.y]);
              }
            }}
          />
        ))
      ) : (
        <div className="flex flex-col items-center justify-center h-48 text-center opacity-60">
          <div className="bg-gray-100 p-4 rounded-full mb-3">
            <ClipboardList size={32} className="text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">Aucun point à sécuriser</p>
        </div>
      )}
    </div>
  );
}
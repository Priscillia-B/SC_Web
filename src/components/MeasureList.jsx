import { showMeasurePopup } from "../utils/PopUpDetailsMeasure.js";

export default function MeasureList({
  measures,
  onMeasuresUpdated,
  setCenterCoords,
  equipments,
  hoverMeasureId,
}) {
  // Render Swal Pop Up to create or update the equipments of a measure
  return (
    <div className="space-y-4 h-[700px] overflow-y-scroll">
      <h1>Measures</h1>
      {measures &&
        measures.map((measure) => (
          <div
            key={measure.id}
            className={`border p-4 rounded shadow cursor-pointer hover:bg-gray-100 ${
              hoverMeasureId === measure.id ? "bg-blue-100" : ""
            }`}
            onClick={() =>
              showMeasurePopup(measure.id, equipments, onMeasuresUpdated)
            }
            onMouseEnter={() => setCenterCoords([measure.posX, measure.posY])}
          >
            <h3 className="text-lg font-semibold">
              {measure.posX} - {measure.posY}
            </h3>
            <p className="text-sm text-gray-600">
              {measure.equipmentCount
                ? `Equipements : ${measure.equipmentCount}`
                : "Aucun équipement"}
            </p>
          </div>
        ))}
    </div>
  );
}

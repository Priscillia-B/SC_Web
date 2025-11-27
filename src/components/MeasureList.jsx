import useMeasurePopup from "../hooks/useMeasurePopup.jsx";

export default function MeasureList({
  measures,
  onMeasuresUpdated,
  setCenterCoords,
  equipments,
  hoverMeasureId,
}) {
  const showMeasurePopup = useMeasurePopup(equipments, onMeasuresUpdated);
  return (
    <div className="h-full space-y-4 overflow-y-scroll">
      {measures?.length > 0 ? (
        measures.map((measure, index) => (
          <div
            key={measure.id}
            className={`border p-4 rounded shadow cursor-pointer hover:bg-gray-100 ${
              hoverMeasureId === measure.id ? "bg-blue-100" : ""
            }`}
            onClick={() => {
              showMeasurePopup(measure.id);
            }}
            onMouseEnter={() => setCenterCoords([measure.posX, measure.posY])}
            onMouseLeave={() => setCenterCoords(null)}
          >
            <h3 className="text-lg font-semibold">{`#${index}`}</h3>
            <p className="text-sm text-gray-600">
              {measure.equipmentCount
                ? `Equipements : ${measure.equipmentCount}`
                : "Aucun équipement"}
            </p>
          </div>
        ))
      ) : (
        <div className="text-gray-500 text-center mt-20">
          Aucune mesure pour ce projet
        </div>
      )}
    </div>
  );
}

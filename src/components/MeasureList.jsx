import { start, import_qrcode, stop } from "../api";
import QrCode from "../components/QrCode";
import Swal from "sweetalert2";
import ButtonExport from "../components/ButtonExport.jsx";
import useMeasurePopup from "../hooks/useMeasurePopup.jsx";

export default function MeasureList({
  measures,
  onMeasuresUpdated,
  setCenterCoords,
  equipments,
  hoverMeasureId,
  selectedProjectId,
}) {
  const showMeasurePopup = useMeasurePopup(equipments, onMeasuresUpdated);

  const handleQRCodeClick = async () => {
    console.log("QR Code button clicked!");

    try {
      try {
        await start();
      } catch (err) {
        if (!err.message.includes("409")) {
          throw err;
        }
        console.log("Server already running, continuing...");
      }

      const datajson = await import_qrcode(selectedProjectId);
      const result = await QrCode(datajson);

      if (result && result.isConfirmed) {
        console.log("SweetAlert validated --> import stopped!");
        stop();
        onMeasuresUpdated();
      }
    } catch (err) {
      console.error("Error while processing QR Code:", err);
      Swal.fire({
        icon: "error",
        title: "Erreur",
        text: err.message || "Unable to generate the QR Code.",
      });
    }
  };
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="space-y-4 overflow-y-scroll">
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

      {selectedProjectId && (
        <div className="flex flex-column">
          <button
            onClick={() => handleQRCodeClick()}
            className="border border-blue-500 bg-white p-4 m-2 rounded-lg shadow-md cursor-pointer 
             hover:bg-blue-50 hover:shadow-lg transition duration-200"
          >
            <p className="text-sm font-medium text-blue-600 text-center">
              Récupérer les donnéees via QR Code
            </p>
          </button>

          <ButtonExport projetId={selectedProjectId} />
        </div>
      )}
    </div>
  );
}

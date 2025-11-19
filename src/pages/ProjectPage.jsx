import { useState } from "react";
import ProjectList from "../components/ProjectList";
import Map from "../components/Map";
import MeasureList from "../components/MeasureList";
import "leaflet/dist/leaflet.css";
import { start, import_qrcode, stop } from "../api";
import QrCode from "../components/QrCode";
import Swal from "sweetalert2";

export default function ProjectPage() {
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);

  const handleMeasuresUpdated = () => {
    setRefreshKey(!refreshKey);
  };

  const handleQRCodeClick = async (projectId) => {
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

      const datajson = await import_qrcode(projectId);
      const result = await QrCode(datajson);

      if (result && result.isConfirmed) {
        console.log("SweetAlert validated --> import stopped!");
        stop();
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
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        <div className="lg:col-span-2">
          <ProjectList onSelect={setSelectedProjectId} />
        </div>

        <div className="lg:col-span-8 h-[500px]">
          {selectedProjectId ? (
            <Map projectId={selectedProjectId} refreshKey={refreshKey} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Select a project to display the map
            </div>
          )}

          <div>
            {selectedProjectId && (
              <button
                onClick={() => handleQRCodeClick(selectedProjectId)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow"
              >
                QRCode
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedProjectId ? (
            <MeasureList
              projectId={selectedProjectId}
              onMeasuresUpdated={handleMeasuresUpdated}
            />
          ) : (
            <div className="text-gray-500 text-center mt-20">
              No measurements to display
            </div>
          )}
        </div>
        {/* Bouton en bas à gauche */}
        <div className="fixed bottom-6 left-6">
          <button onClick={handleQRCodeClick} className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow">
            QRCode
          </button>
        </div>
      </div>
    </>
  );
}

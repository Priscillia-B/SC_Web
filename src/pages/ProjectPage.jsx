import { useState, useEffect } from "react";
import ProjectList from "../components/ProjectList";
import Map from "../components/Map";
import MeasureList from "../components/MeasureList";
import "leaflet/dist/leaflet.css";
import {
  start,
  import_qrcode,
  stop,
  get_projects_by_id,
  get_equipements,
} from "../api";
import QrCode from "../components/QrCode";
import Swal from "sweetalert2";

export default function ProjectPage() {
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [hoverMeasureId, setHoverMeasureId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(false);
  const [measures, setMeasures] = useState(null);
  const [equipments, setEquipments] = useState(null);
  const [centerCoords, setCenterCoords] = useState([48.5839, 7.7455]);

  /**
   * Triggers a cross-component state synchronization (refresh) after a successful API write.
   * Increments a shared 'refreshKey' in the parent, forcing the Map
   * to reload its data from the API to ensure UI consistency.
   */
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
        setRefreshKey(!refreshKey);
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

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(selectedProjectId);
        setMeasures(res.securityMeasures);
      } catch (error) {
        console.error("Erreur lors du chargement des mesures :", error);
      }
    };

    loadData();
  }, [selectedProjectId, refreshKey]);

  // Get all possible equipments
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await get_equipements();
        setEquipments(res);
      } catch (error) {
        console.error("Erreur chargement projets :", error);
      }
    };
    loadProjects();
  }, []);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        <div className="lg:col-span-2">
          <ProjectList
            selectedProjectId={selectedProjectId}
            onProjectSelect={setSelectedProjectId}
          />
        </div>

        <div className="lg:col-span-8 h-[500px]">
          {selectedProjectId ? (
            <Map
              measures={measures}
              centerCoords={centerCoords}
              equipments={equipments}
              onMeasuresUpdated={handleMeasuresUpdated}
              setHoverMeasureId={setHoverMeasureId}
            />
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
              measures={measures}
              projectId={selectedProjectId}
              onMeasuresUpdated={handleMeasuresUpdated}
              setCenterCoords={setCenterCoords}
              equipments={equipments}
              hoverMeasureId={hoverMeasureId}
            />
          ) : (
            <div className="text-gray-500 text-center mt-20">
              No measurements to display
            </div>
          )}
        </div>
      </div>
    </>
  );
}

import { FileUp } from "lucide-react";
import { useEffect } from "react";
import ButtonExport from "./ButtonExport";
import ButtonForMobile from "./ButtonForMobile";
import { Download, Upload } from "lucide-react";
import { get_projects_by_id } from "../../../api/projectsApi.js";

export default function Export({ projectId }) {

  useEffect(() => {
    const loadData = async () => {
      try {
        await get_projects_by_id(projectId);
      } catch (error) {
        console.error("Erreur lors du chargement de l'événement :", error);
      }
    };

    loadData();
  }, [projectId]);

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2 text-left w-full">
        <FileUp size={24} />
        Exports et synchronisation
      </h2>
      <div className="flex flex-col md:flex-row gap-6 w-full flex-1">
        <div className="flex-1 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col min-w-0">
          <div className="flex items-center gap-2 mb-6 text-gray-800">
            <Download size={20} className="text-green-600" />
            <h2 className="text-lg font-bold">Exporter les données</h2>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 w-full">
            <ButtonExport projectId={projectId} className="w-full sm:w-auto" />
            <ButtonForMobile projectId={projectId} type="export" className="w-full sm:w-auto" />
          </div>
        </div>
        <div className="flex-1 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col min-w-0">
          <div className="flex items-center gap-2 mb-6 text-gray-800">
            <Upload size={20} className="text-blue-600" />
            <h2 className="text-lg font-bold">Importer les données</h2>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 w-full">
            <ButtonForMobile projectId={projectId} type="import" className="w-full sm:w-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}

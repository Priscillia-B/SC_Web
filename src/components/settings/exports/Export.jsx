import { FileUp } from "lucide-react";
import ButtonExport from "./ButtonExport";
import ButtonForMobile from "./ButtonForMobile";
import { Download, Upload } from "lucide-react";

export default function Export({ projectId, project}) {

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
            <h2 className="text-lg font-bold">Exporter le projet</h2>
          </div>

          {/* flex-1 ici permet à cette div de prendre toute la hauteur disponible */}
          <div className="flex flex-col items-stretch gap-4 w-full flex-1">
            <ButtonExport projectId={projectId} projectName={project?.name} />
          </div>
        </div>
        <div className="flex-1 bg-white p-4 md:p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col min-w-0">
          <div className="flex items-center gap-2 mb-6 text-gray-800">
            <Upload size={20} className="text-blue-600" />
            <h2 className="text-lg font-bold">Import/export vers le mobile</h2>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 w-full">
            <ButtonForMobile
              projectId={projectId}
              type="import"
              className="w-full sm:w-auto"
            />
            <ButtonForMobile
              projectId={projectId}
              type="export"
              className="w-full sm:w-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

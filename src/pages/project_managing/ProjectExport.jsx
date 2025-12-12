import { useParams } from "react-router";
import { useState, useEffect } from "react";
import ButtonExport from "../../components/button/ButtonExport";
import ButtonForMobile from "../../components/button/ButtonForMobile";
import { ArrowRightLeft, Download, Upload } from "lucide-react";
import { get_projects_by_id } from "../../api/projectsApi.js";

export default function ProjectExport() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await get_projects_by_id(projectId);
        setProject(res);
      } catch (error) {
        console.error("Erreur lors du chargement de l'événement :", error);
      }
    };

    loadData();
  }, [projectId]);
  return (
    <div className="w-ful h-full flex flex-col p-6">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-200 shrink-0">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
          <ArrowRightLeft size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Synchronisation : {project?.name}</h1>
          <p className="text-gray-500 text-sm">
            Exportez ou importez les données de votre événement
          </p>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-6 w-full">
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-6 text-gray-800">
            <Download size={20} className="text-green-600" />
            <h2 className="text-lg font-bold">Exporter les données</h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <ButtonExport projetId={projectId} />
            <ButtonForMobile projectId={projectId} type="export" />
          </div>
        </div>
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-2 mb-6 text-gray-800">
            <Upload size={20} className="text-blue-600" />
            <h2 className="text-lg font-bold">Importer les données</h2>
          </div>
          <div>
            <ButtonForMobile projectId={projectId} type="import" />
          </div>
        </div>
      </div>
    </div>
  );
}

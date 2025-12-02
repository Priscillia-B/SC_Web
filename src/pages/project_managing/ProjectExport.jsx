import { useParams } from "react-router";
import ButtonExport from "../../components/button/ButtonExport";
import ButtonForMobile from "../../components/button/ButtonForMobile";

export default function ProjectExport() {
  const { projectId } = useParams();

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">
        Synchronisation des données
      </h1>
      <p className="text-gray-600 mb-8">
        Gérez les échanges de données entre l'application web et vos fichiers ou
        appareils mobiles.
      </p>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">
            Exporter les données
          </h2>
          <div className="flex flex-wrap gap-4">
            <ButtonExport projetId={projectId} />
            <ButtonForMobile projectId={projectId} type="export" />
          </div>
        </div>

        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">
            Importer les données
          </h2>
          <div className="flex flex-wrap gap-4">
            <ButtonForMobile projectId={projectId} type="import" />
          </div>
        </div>
      </div>
    </div>
  );
}

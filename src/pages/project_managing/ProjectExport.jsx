import ButtonExport from "../../components/ButtonExport";
import { useParams } from "react-router";
import ButtonImport from "../../components/ButtonImport";

export default function ProjectExport() {
  const { projectId } = useParams();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Import et Export des données du projet
      </h1>
      <p>
        Cette section vous permet d'importer et d'exporter les données liées à
        votre projet graçe à votre smartphone.
      </p>
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Export des données</h2>
        <ButtonExport projetId={projectId} />
      </div>
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Import des données</h2>
        <ButtonImport projectId={projectId} />
      </div>
    </div>
  );
}

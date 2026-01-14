import Swal from "sweetalert2";
import { export_excel, export_pdf } from "../../../api/exportApi";
import { errorPopUp } from "../../../utils/notify";
import { FileText, Table } from "lucide-react";

export default function ButtonExport({ projectId, projectName }) {
  const showDownloadConfirmation = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);

    Swal.fire({
      title: "Votre Export",
      html: `<p>Cliquez sur le bouton pour télécharger votre PDF.</p>`,
      showCloseButton: true,
      showConfirmButton: true,
      confirmButtonText: "Télécharger",
      focusConfirm: false,
      preConfirm: () => {
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
      },
    });
  };

  const handlePdfExport = async () => {
    const pdfOptions = await Swal.fire({
      title: "Options d'export PDF",
      html: `
        <div style='text-align:left; margin-left: 4em;'>
          <label><input type='checkbox' id='includeTeams' checked /> Inclure les équipes</label><br/>
          <label><input type='checkbox' id='includeMeasures' checked /> Inclure les mesures de sécurité</label><br/>
          <label><input type='checkbox' id='includeMap' checked /> Inclure la carte</label>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Générer le PDF",
      cancelButtonText: "Annuler",
      preConfirm: () => ({
        includeTeams: document.getElementById("includeTeams").checked,
        includeMeasures: document.getElementById("includeMeasures").checked,
        includeMap: document.getElementById("includeMap").checked,
      }),
    });

    if (!pdfOptions.isConfirmed) return;

    Swal.fire({
      title: "Génération du PDF...",
      text: "Veuillez patienter pendant la création de votre document.",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const file = await export_pdf(
        projectId,
        pdfOptions.value.includeTeams,
        pdfOptions.value.includeMeasures,
        pdfOptions.value.includeMap
      );

      if (file instanceof Blob) {
        showDownloadConfirmation(file, `${projectName}.pdf`);
      } else {
        throw new Error("Le format de fichier est invalide");
      }
    } catch {
      errorPopUp(
        "Une erreur est survenue lors de la génération du PDF.",
        "Échec de l'exportation"
      );
    }
  };

  const handleExcelExport = async () => {
    Swal.fire({
      title: "Génération de l'Excel...",
      text: "Veuillez patienter pendant la création de votre document.",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const file = await export_excel(projectId);
      if (file instanceof Blob) {
        const url = window.URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${projectName}.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        Swal.close();
      } else {
        throw new Error("Le format de fichier est invalide");
      }
    } catch {
      errorPopUp("Erreur lors de la génération de l'Excel", "Échec");
    }
  };

  return (
    <>
      <button
        onClick={handlePdfExport}
        className="border border-red-500 bg-white p-2 rounded-lg shadow-md cursor-pointer w-full hover:bg-red-50 hover:shadow-lg transition duration-200 flex flex-col items-center justify-center min-w-0 max-w-full"
        style={{ minWidth: 0, maxWidth: "100%" }}
      >
        <FileText className="text-red-600" size={20} />
        <span className="text-sm font-medium text-red-600 mt-1">
          Export PDF
        </span>
      </button>

      <button
        onClick={handleExcelExport}
        className="border border-green-600 bg-white p-2 rounded-lg shadow-md cursor-pointer w-full hover:bg-green-50 hover:shadow-lg transition duration-200 flex flex-col items-center justify-center min-w-0 max-w-full"
        style={{ minWidth: 0, maxWidth: "100%" }}
      >
        <Table className="text-green-700" size={20} />
        <span className="text-sm font-medium text-green-700 mt-1">
          Export Excel
        </span>
      </button>
    </>
  );
}

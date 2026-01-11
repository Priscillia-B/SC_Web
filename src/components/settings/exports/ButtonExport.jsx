import Swal from "sweetalert2";
import { export_excel, export_pdf } from "../../../api/exportApi";
import { errorPopUp } from "../../../utils/notify";
import { FolderInput } from "lucide-react";

async function handleClickDownloadExcel(blob, filename = "export.xlsx") {
  const url = window.URL.createObjectURL(blob);

  Swal.fire({
    title: "Votre Export",
    html: `<p>Cliquez sur le bouton pour télécharger votre fichier Excel.</p>`,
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
      window.URL.revokeObjectURL(url);
    },
  });
}

async function handleClickDownloadPDF(blob, filename = "export.pdf") {
  const url = window.URL.createObjectURL(blob);

  Swal.fire({
    title: "Votre Export",
    html: `<p>Cliquez sur le bouton pour télécharger votre fichier PDF.</p>`,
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
      window.URL.revokeObjectURL(url);
    },
  });
}

export default function ButtonExport({ projectId }) {
  const handleClickDownload = async () => {
    const result = await Swal.fire({
      title: "Exporter l'événement",
      text: "Choisissez votre type d'export",
      showCloseButton: true,
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: "PDF export",
      cancelButtonText: "Excel export",
    });

    const isPDF = result.isConfirmed;
    const isExcel = result.dismiss === Swal.DismissReason.cancel;

    if (isPDF) {
      // Demande les options PDF à l'utilisateur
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
        confirmButtonText: 'Exporter',
        preConfirm: () => {
          return {
            includeTeams: document.getElementById('includeTeams').checked,
            includeMeasures: document.getElementById('includeMeasures').checked,
            includeMap: document.getElementById('includeMap').checked,
          };
        }
      });
      if (!pdfOptions.isConfirmed) return;
      Swal.fire({
        title: "Génération du PDF...",
        text: "Veuillez patienter pendant la création de votre document.",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      let file;
      let success = false;
      try {
        file = await export_pdf(
          projectId,
          pdfOptions.value.includeTeams,
          pdfOptions.value.includeMeasures,
          pdfOptions.value.includeMap
        );
        if (file instanceof Blob) {
          handleClickDownloadPDF(file);
          success = true;
        } else {
          console.error(`L'export n'a pas retourné un Blob :`, file);
        }
      } catch (error) {
        console.error("Erreur lors de l'exportation:", error);
      } finally {
        if (!success) {
          errorPopUp(
            "Une erreur est survenue lors de la communication avec le serveur.",
            "Échec de l'exportation"
          );
        }
      }
      return;
    }
    if (isExcel) {
      Swal.fire({
        title: "Génération de l'Excel...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      let file;
      let success = false;
      try {
        file = await export_excel(projectId);
        if (file instanceof Blob) {
          handleClickDownloadExcel(file);
          success = true;
        } else {
          console.error(`L'export n'a pas retourné un Blob :`, file);
        }
      } catch (error) {
        console.error("Erreur lors de l'exportation:", error);
      } finally {
        if (!success) {
          errorPopUp(
            "Une erreur est survenue lors de la communication avec le serveur.",
            "Échec de l'exportation"
          );
        }
      }
    }
  };

  return (
    <button
      onClick={() => handleClickDownload()}
      className="border border-orange-500 bg-white p-2 rounded-lg shadow-md cursor-pointer w-full \
        hover:bg-orange-50 hover:shadow-lg transition duration-200 flex flex-col items-center justify-center min-w-0 max-w-full"
      style={{ minWidth: 0, maxWidth: '100%' }}
    >
      <FolderInput className="text-orange-600" size={24} />
      <p className="text-sm font-medium text-orange-600 text-center w-full">
        Exporter les données
      </p>
    </button>
  );
}

import Swal from "sweetalert2";
import { export_excel, export_pdf } from "../../api/exportApi";
import { errorPopUp } from "../../utils/notify";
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

export default function ButtonExport({ projetId }) {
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

    if (isPDF || isExcel) {
      Swal.fire({
        title: isPDF ? "Génération du PDF..." : "Génération de l'Excel...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      let file;
      let success = false;

      try {
        if (isPDF) {
          file = await export_pdf(projetId);
        } else if (isExcel) {
          file = await export_excel(projetId);
        }

        if (file instanceof Blob) {
          if (isPDF) {
            handleClickDownloadPDF(file);
          } else {
            handleClickDownloadExcel(file);
          }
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
      className="border border-orange-500 bg-white p-4 m-2 rounded-lg shadow-md cursor-pointer 
             hover:bg-orange-50 hover:shadow-lg transition duration-200
             flex flex-col items-center justify-center gap-2 min-w-[200px]"
    >
      <FolderInput className="text-orange-600" size={24} />
      <p className="text-sm font-medium text-orange-600 text-center">
        Exporter les données
      </p>
    </button>
  );
}

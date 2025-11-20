import Swal from "sweetalert2";
import { export_excel } from "../api";

export async function handleClickDownloadExcel(blob, filename = "export.xlsx") {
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

export default function ButtonExport({projetId}) {
  console.log(projetId);
  
  const handleClickDownload = async (projetId) => {
    Swal.fire({
      title: "Exportez le projet",
      text: "Choisissez votre type d'export",
      showCloseButton: true,
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: "PDF export",
      cancelButtonText: "Excel export",
    }).then(async (result) => {
      if (result.isConfirmed) {
        return;
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        console.log(projetId);
        const exportFile = await export_excel(projetId);
        if (exportFile instanceof Blob) {
          handleClickDownloadExcel(exportFile);
        } else {
          console.error("export_excel n’a pas retourné un Blob :", exportFile);
        }
        return;
      }
    });
  };

    return (
      <>
        <button
          onClick={() => handleClickDownload(projetId)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow"
        >
          Export Button
        </button>
      </>
    );
}

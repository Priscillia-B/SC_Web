import Swal from "sweetalert2";
import { export_excel, export_pdf } from "../api";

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

export async function handleClickDownloadPDF(blob, filename = "export.pdf") {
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
        const PDFFile = await export_pdf(projetId);
        if (PDFFile instanceof Blob) {
          handleClickDownloadPDF(PDFFile);
        } else {
          console.error("export_pdf n’a pas retourné un Blob :", PDFFile);
        }
        return;
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        console.log(projetId);
        const excelFile = await export_excel(projetId);
        if (excelFile instanceof Blob) {
          handleClickDownloadExcel(excelFile);
        } else {
          console.error("export_excel n’a pas retourné un Blob :", excelFile);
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

import { start, stop, export_team } from "../../api/mobileApi";
import QrCode from "../QrCode";
import { errorPopUp } from "../../utils/notify";
import { Upload, FileDown } from "lucide-react";
import { export_pdf_by_team } from "../../api/exportApi";
import Swal from "sweetalert2";

export default function ButtonForTeams({ teamId, teamNumber, teamName, projectName }) {
  const handleQRCodeClick = async () => {
    try {
      try {
        await start();
      } catch (err) {
        if (!err.message.includes("409")) {
          throw err;
        }
      }

      const datajson = await export_team(teamId);
      const result = await QrCode(datajson);

      if (result && result.isConfirmed) {
        stop();
      }
    } catch (err) {
      console.error("Error while processing QR Code:", err);
      errorPopUp("Erreur lors de la communication avec le mobile");
    }
  };

  const handleClickDownload = async () => {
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
    file = await export_pdf_by_team(teamId);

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
};

  async function handleClickDownloadPDF(blob, filename = `${projectName} - planning équipe ${teamNumber} - ${teamName}.pdf`) {
    const url = window.URL.createObjectURL(blob);
  
    Swal.fire({
      title: "Votre Export",
      html: `<p>Cliquez sur le bouton pour télécharger votre planning PDF.</p>`,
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

  return (
    <>
    <button
      onClick={handleClickDownload}
      className={
        " bg-blue-100 p-2 rounded-lg cursor-pointer " +
        "hover:bg-blue-200 hover:shadow-lg transition duration-200 flex items-center justify-center text-blue-600"
      }
      style={{ height: 40, width: 40 }}
    >
      <FileDown size={20} />
    </button>
     <button
      onClick={handleQRCodeClick}
      className={
        " bg-green-100 p-2 rounded-lg cursor-pointer " +
        "hover:bg-green-200 hover:shadow-lg transition duration-200 flex items-center justify-center text-green-600"
      }
      style={{ height: 40, width: 40 }}
    >
      <Upload size={20} />
    </button>
    </>
  );
}

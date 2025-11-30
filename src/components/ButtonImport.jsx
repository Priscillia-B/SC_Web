import { start, import_qrcode, stop } from "../api";
import QrCode from "../components/QrCode";
import Swal from "sweetalert2";

export default function ButtonImport({ projectId }) {
  const handleQRCodeClick = async () => {
    console.log("QR Code button clicked!");

    try {
      try {
        await start();
      } catch (err) {
        if (!err.message.includes("409")) {
          throw err;
        }
        console.log("Server already running, continuing...");
      }

      const datajson = await import_qrcode(projectId);
      const result = await QrCode(datajson);

      if (result && result.isConfirmed) {
        console.log("SweetAlert validated --> import stopped!");
        stop();
      }
    } catch (err) {
      console.error("Error while processing QR Code:", err);
      Swal.fire({
        icon: "error",
        title: "Erreur",
        text: err.message || "Unable to generate the QR Code.",
      });
    }
  };
  return (
    <button
      onClick={() => handleQRCodeClick()}
      className="border border-blue-500 bg-white p-4 m-2 rounded-lg shadow-md cursor-pointer 
        hover:bg-blue-50 hover:shadow-lg transition duration-200"
    >
      <p className="text-sm font-medium text-blue-600 text-center">
        Récupérer les donnéees via QR Code
      </p>
    </button>
  );
}

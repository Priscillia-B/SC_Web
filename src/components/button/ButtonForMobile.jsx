import { start, import_qrcode, stop } from "../../api/mobileApi";
import QrCode from "../QrCode";
import { errorPopUp } from "../../utils/notify";
import { Upload, Download } from "lucide-react";

export default function ButtonForMobile({ projectId, type = "import" }) {
  const isExport = type === "export";

  const config = isExport
    ? {
        label: "Envoyer vers mobile",
        icon: Upload,
        style: "border-green-500 text-green-600 hover:bg-green-50",
        iconColor: "text-green-600",
      }
    : {
        label: "Récupérer depuis mobile",
        icon: Download,
        style: "border-blue-500 text-blue-600 hover:bg-blue-50",
        iconColor: "text-blue-600",
      };

  const Icon = config.icon;

  const handleQRCodeClick = async () => {
    console.log(`QR Code ${type} button clicked!`);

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
        console.log("SweetAlert validated --> sync stopped!");
        stop();
      }
    } catch (err) {
      console.error("Error while processing QR Code:", err);
      errorPopUp("Erreur lors de la communication avec le mobile");
    }
  };

  return (
    <button
      onClick={() => handleQRCodeClick()}
      className={`border bg-white p-4 m-2 rounded-lg shadow-md cursor-pointer 
        hover:shadow-lg transition duration-200 flex flex-col items-center gap-2 min-w-[200px] ${config.style}`}
    >
      <Icon className={config.iconColor} size={24} />
      <p className={`text-sm font-medium ${config.iconColor} text-center`}>
        {config.label}
      </p>
    </button>
  );
}

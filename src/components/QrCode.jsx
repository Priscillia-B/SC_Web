import Swal from "sweetalert2";
import QRCode from "qrcode";

export default async function QrCode(datajson) {
  try {
    const value =
      typeof datajson === "string" ? datajson : JSON.stringify(datajson ?? "");

    const dataUrl = await QRCode.toDataURL(value);

    return Swal.fire({
      title: "QR Code de chargemment",
      text: "Voici votre QR Code de chargement. Scanner ce QRCode avec l'application mobile pour transférer vos données.",
      imageUrl: dataUrl,
      imageWidth: 250,
      imageHeight: 250,
    });
  } catch (err) {
    console.error("Erreur QR:", err);

    return Swal.fire({
      icon: "error",
      title: "Erreur",
      text: "L'import tourne déjà.",
    });
  }
}

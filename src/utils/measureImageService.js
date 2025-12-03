import { upload_image, delete_image } from "../api/imagesApi.js";

// Convertit un fichier en chaîne Base64
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result);
    };
    reader.onerror = (error) => reject(error);
  });
};

// Gère la synchronisation des images (suppression et ajout)
export const processMeasureImages = async (
  measureId,
  newImages,
  deletedImageIds
) => {
  const promises = [];

  // Suppressions
  if (deletedImageIds && deletedImageIds.length > 0) {
    deletedImageIds.forEach((id) => {
      promises.push(delete_image(id));
    });
  }

  // Ajouts
  if (newImages && newImages.length > 0) {
    for (const file of newImages) {
      // On attend la conversion complète
      const base64Full = await fileToBase64(file);
      const payload = {
        imageBase64: base64Full,
        securityMeasureId: measureId.toString(),
      };

      promises.push(upload_image(payload));
    }
  }

  // On attend que tout soit fini
  await Promise.all(promises);
};

import { useCallback } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import {
  update_measures,
  get_measures_by_id,
  get_images_by_measure,
} from "../api.js";
import { baseUrl } from "../../apiUrl.js";

const MySwal = withReactContent(Swal);

const ImageGallery = ({ imageList }) => {
  if (!imageList || imageList.length === 0) {
    return (
      <div className="mt-5 text-left">
        <strong>
          <h4>Photos :</h4>
        </strong>
        <p className="mb-5 text-gray-500">
          Aucune photo n'est disponible pour cette mesure.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 text-left max-h-52 overflow-y-auto">
      <strong>
        <h4>Photos ({imageList.length}) :</h4>
      </strong>
      <div className="flex gap-2 overflow-x-auto pt-2 pb-2">
        {imageList.map((img, index) => (
          <img
            key={index}
            src={`${baseUrl}${img.url}`}
            alt="Mesure Photo"
            // Classes Tailwind: min-w-[100px], h-24 (96px), object-cover, rounded-md, cursor-pointer
            className="min-w-[100px] h-24 object-cover rounded-md cursor-pointer"
            onClick={() => window.open(`${baseUrl}${img.url}`, "_blank")}
          />
        ))}
      </div>
    </div>
  );
};

export default function useMeasurePopup(
  equipments,
  onMeasuresUpdated,
  handleClosePopup
) {
  const showPopup = useCallback(
    async (measureId) => {
      if (!equipments || equipments.length === 0) {
        return MySwal.fire(
          "Erreur",
          "La liste des équipements n'est pas chargée ou est vide.",
          "error"
        );
      }

      MySwal.fire({
        title: "Chargement des détails...",
        didOpen: () => {
          MySwal.showLoading();
        },
        allowOutsideClick: false,
      });

      let measureDetails;
      let imageList = [];

      try {
        measureDetails = await get_measures_by_id(measureId);

        if (measureDetails.hasImages) {
          imageList = await get_images_by_measure(measureId);
        }
      } catch (error) {
        MySwal.fire(
          "Erreur",
          "Impossible de charger les détails complets de la mesure.",
          "error"
        );

        if (handleClosePopup) handleClosePopup();
        return;
      }

      MySwal.close();

      const measureComment = measureDetails.comment || "";
      const currentEquipment = measureDetails.equipment || {
        id: null,
        length: 0,
      };

      const initialEquipmentId = currentEquipment.id
        ? currentEquipment.id.toString()
        : "";
      const initialEquipmentCount =
        measureDetails.equipmentCount > 0 ? measureDetails.equipmentCount : "";

      // Construction du contenu JSX
      const popupContent = (
        <>
          <ImageGallery imageList={imageList} />

          <div className="text-left mt-3 mb-4 border border-gray-300 p-3 rounded-md bg-gray-50">
            <strong>Commentaire :</strong>
            <p className="m-0 whitespace-pre-wrap text-sm">
              {measureComment || "Aucun commentaire."}
            </p>
          </div>

          <label htmlFor="swal-input2" className="block text-left font-bold">
            Équipement :
          </label>
          <select
            id="swal-input2"
            className="swal2-select mb-4 mt-2 block border border-gray-300 p-3 rounded-md"
            defaultValue={initialEquipmentId}
          >
            <option value="" disabled>
              -- Choisir un type --
            </option>
            {equipments.map((eq) => (
              <option key={eq.id} value={eq.id}>
                {eq.name}
              </option>
            ))}
          </select>

          <label
            htmlFor="swal-input1"
            className="block text-left font-bold mt-2"
          >
            Nombre d'équipement :
          </label>
          <input
            id="swal-input1"
            className="swal2-input block border border-gray-300 rounded-md"
            type="number"
            min="1"
            placeholder="Nombre d'équipement"
            defaultValue={initialEquipmentCount}
          />
        </>
      );

      const { value: formValues } = await MySwal.fire({
        title: "Modifier la mesure",
        html: popupContent,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Valider",
        cancelButtonText: "Annuler",
        preConfirm: () => {
          const input = document.getElementById("swal-input1")?.value;
          const select = document.getElementById("swal-input2")?.value;

          const parsedNumber = parseInt(input, 10);

          if (!select) {
            MySwal.showValidationMessage(
              "Veuillez sélectionner un équipement."
            );
            return false;
          }

          if (!input || isNaN(parsedNumber) || parsedNumber < 1) {
            MySwal.showValidationMessage(
              "Veuillez entrer un nombre d'équipements valide (supérieur ou égal à 1)."
            );
            return false;
          }

          return {
            equipmentCount: parsedNumber,
            equipmentId: select,
          };
        },
      });

      if (formValues) {
        try {
          const selectedEquipment = equipments.find(
            (eq) => eq.id.toString() === formValues.equipmentId
          );
          const dataToSend = {
            equipmentCount: formValues.equipmentCount,
            equipmentId: formValues.equipmentId,
          };

          await update_measures(measureDetails.id, dataToSend);

          MySwal.fire(
            "Succès!",
            `Ajout de ${dataToSend.equipmentCount} ${selectedEquipment.name}.`,
            "success"
          );

          onMeasuresUpdated();
          if (handleClosePopup) handleClosePopup();
        } catch (error) {
          MySwal.fire(
            "Erreur API",
            "La modification n'a pas pu être sauvegardée sur le serveur.",
            "error"
          );
          console.error("Erreur lors de la mise à jour de la mesure:", error);
          if (handleClosePopup) handleClosePopup();
        }
      } else {
        if (handleClosePopup) handleClosePopup();
      }
    },
    [equipments, onMeasuresUpdated, handleClosePopup]
  );

  return showPopup;
}

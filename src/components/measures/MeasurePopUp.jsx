import { useCallback } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { update_measures, get_measures_by_id } from "../../api/measuresApi.js";
import { get_images_by_measure } from "../../api/imagesApi.js";
import { errorPopUp, notify } from "../../utils/notify.js";
import { processMeasureImages } from "../../utils/measureImageService.js";
import MeasureEditForm from "./MeasureEditForm.jsx";

const MySwal = withReactContent(Swal);

const fetchMeasureData = async (measureId) => {
  const details = await get_measures_by_id(measureId);
  const images = details.hasImages
    ? await get_images_by_measure(measureId)
    : [];
  return { details, images };
};

export default function MeasurePopUp(
  equipments,
  onMeasuresUpdated,
  projectId,
  handleClosePopup
) {
  const showPopup = useCallback(
    async (measureId) => {
      if (!equipments?.length) {
        return errorPopUp("Liste des équipements vide ou non chargée.");
      }

      try {
        const { details, images } = await fetchMeasureData(measureId);

        const initialData = {
          equipmentId: details.equipment?.id?.toString() || "",
          equipmentCount: details.equipmentCount ?? 0,
          title: details.title || "",
          comment: details.comment || "",
          installDate: details.installDate || "",
          uninstallDate: details.uninstallDate || "",
          installTeamId: details.installTeam?.id || "",
          uninstallTeamId: details.uninstallTeam?.id || "",
        };

        let currentFormData = {
          ...initialData,
          newImages: [],
          deletedImageIds: [],
        };

        const { value: formValues } = await MySwal.fire({
          title: "Modifier le point à sécuriser",
          html: (
            <div className="max-h-[70vh] overflow-y-auto overflow-x-hidden px-1">
              <MeasureEditForm
                projectId={projectId}
                initialData={initialData}
                equipments={equipments}
                existingImages={images}
                onFormChange={(newData) => (currentFormData = newData)}
              />
            </div>
          ),
          showCancelButton: true,
          confirmButtonText: "Enregistrer",
          cancelButtonText: "Annuler",
          focusConfirm: false,
          showLoaderOnConfirm: true,
          preConfirm: async () => {
            const {
              equipmentId,
              equipmentCount,
              title,
              installDate,
              uninstallDate,
            } = currentFormData;

            ////////// Validation //////////
            if (equipmentCount < 0)
              return MySwal.showValidationMessage(
                "La quantité doit être positive."
              );
            if (!equipmentId && equipmentCount > 0)
              return MySwal.showValidationMessage(
                "Veuillez indiquer un équipement ou saisir 0 comme nombre d’équipements."
              );
            if (!title || title.trim() === "")
              return MySwal.showValidationMessage(
                "Veuillez renseigner un nom."
              );
            if (installDate && uninstallDate) {
              if (new Date(uninstallDate) < new Date(installDate)) {
                return MySwal.showValidationMessage(
                  "La date de retrait ne peut pas être antérieure à la date d'installation."
                );
              }
            }

            const installInput = document.getElementById("install-date-input");
            const uninstallInput = document.getElementById(
              "uninstall-date-input"
            );

            if (installInput && installInput.validity.badInput) {
              return MySwal.showValidationMessage(
                "La date d'installation est incomplète (Jour, Mois, Année, Heure et Minutes requises)."
              );
            }
            if (uninstallInput && uninstallInput.validity.badInput) {
              return MySwal.showValidationMessage(
                "La date de retrait est incomplète (Jour, Mois, Année, Heure et Minutes requises)."
              );
            }

            ////////// Préparation des données //////////
            const dataToSend = { ...currentFormData };
            // On retire les images de la measure, car gérées à part
            delete dataToSend.newImages;
            delete dataToSend.deletedImageIds;

            try {
              dataToSend.installDate = installDate
                ? new Date(installDate).toISOString()
                : null;
              dataToSend.uninstallDate = uninstallDate
                ? new Date(uninstallDate).toISOString()
                : null;
            } catch {
              return MySwal.showValidationMessage("Format de date invalide.");
            }

            try {
              await update_measures(measureId, dataToSend);

              // Ajout et retrait des images
              await processMeasureImages(
                measureId,
                currentFormData.newImages,
                currentFormData.deletedImageIds
              );

              return dataToSend;
            } catch (error) {
              console.error(error);
              MySwal.showValidationMessage(
                "Erreur lors de la sauvegarde : " + error.message
              );
            }
          },
        });

        if (formValues) {
          notify(`Point "${currentFormData.title}" mis à jour`);
          onMeasuresUpdated();
        }
      } catch (error) {
        console.error(error);
        errorPopUp("Erreur lors du chargement.");
      } finally {
        if (handleClosePopup) handleClosePopup();
      }
    },
    [equipments, onMeasuresUpdated, handleClosePopup, projectId]
  );

  return showPopup;
}

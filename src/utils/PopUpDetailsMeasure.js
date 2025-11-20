import Swal from "sweetalert2";
import { baseUrl } from "../../apiUrl.js";
import {
    update_measures,
    get_measures_by_id,
    get_images_by_measure,
} from "../api.js";


export async function showMeasurePopup(measureId, equipments, onMeasuresUpdated) {
    if (!equipments || equipments.length === 0) {
        return Swal.fire(
            "Erreur",
            "La liste des équipements n'est pas chargée ou est vide.",
            "error"
        );
    }

    // Affiche un écran de chargement pendant la récupération des détails
    Swal.fire({
        title: "Chargement des détails...",
        didOpen: () => {
            Swal.showLoading();
        },
        allowOutsideClick: false,
    });

    let measureDetails;
    let imagesHtml = `
    <div style="margin-top: 20px; text-align: left;">
        <strong><h4>Photos :</h4></strong> 
        <p style="margin-bottom: 20px; color: #777;">Aucune photo n'est disponible pour cette mesure.</p>
    </div>`;
    let measureComment = "";

    try {
        // 1. Appel pour les détails complets (incluant hasImages et comment)
        measureDetails = await get_measures_by_id(measureId);
        measureComment = measureDetails.comment || "";

        if (measureDetails.hasImages) {
            const imageList = await get_images_by_measure(measureId);

            // Construction du HTML pour les images
            imagesHtml = `
              <div style="margin-top: 20px; text-align: left; max-height: 200px; overflow-y: auto;">
                  <strong><h4>Photos (${imageList.length}) :</h4></strong>
                  <div style="display: flex; gap: 10px; overflow-x: auto; padding-bottom: 10px; padding-top: 10px;">
                      ${imageList
                    .map((img) => {
                        return `
                              <img src="${baseUrl}${img.url}" 
                                   alt="Mesure Photo" 
                                   style="min-width: 100px; height: 100px; object-fit: cover; border-radius: 4px; cursor: pointer;"
                                   onclick="window.open('${baseUrl}${img.url}', '_blank');" />
                          `;
                    })
                    .join("")}
                  </div>
              </div>
          `;
        }
    } catch (error) {
        Swal.fire(
            "Erreur",
            "Impossible de charger les détails complets de la mesure.",
            "error"
        );
        console.error("Erreur API lors du chargement des détails:", error);
        return;
    }

    Swal.close();

    const currentEquipment = measureDetails.equipment || { id: null, length: 0 };
    const isUpdateMode = !!currentEquipment.id;

    const initialEquipmentId = currentEquipment.id
        ? currentEquipment.id.toString()
        : "";

    const equipmentOptions = equipments.map(
        (eq) =>
            `<option value="${eq.id}" ${eq.id.toString() === initialEquipmentId ? "selected" : ""
            }>${eq.name}</option>`
    )
        .join("");

    const { value: formValues } = await Swal.fire({
        title: `${isUpdateMode ? "Modifier l'équipement" : "Ajouter un équipement"
            }`,

        html: `
          ${imagesHtml}
          <div style="text-align: left; margin-top: 10px; margin-bottom: 15px; border: 1px solid #ddd; padding: 10px; border-radius: 5px; background-color: #f9f9f9;">
              <strong>Commentaire :</strong> 
              <p style="margin: 0; white-space: pre-wrap; font-size: 0.9em;">${measureComment || "Aucun commentaire."
            }</p>
          </div>
            <div for="swal-input2" style="display:block; text-align:left; font-weight:bold;">
              Équipement :
            </div>
          <select id="swal-input2" class="swal2-select" style="margin-bottom: 15px; margin-top:10px;">
              <option value="" disabled ${!initialEquipmentId ? "selected" : ""
            }>-- Choisir un type --</option>const showPopup = async (measureId) => {
              ${equipmentOptions} 
          </select>
          <div for="swal-input2" style="display:block; text-align:left; font-weight:bold; margin-top:10px;">
              Nombre d'équipement :
            </div>
          <input 
              id="swal-input1" 
              class="swal2-input" 
              type="number" 
              min="1"
              placeholder="Nombre d'équipement"
              value=${measureDetails.equipmentCount > 0 ? measureDetails.equipmentCount : ''}>
      `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Valider",
        cancelButtonText: "Annuler",
        preConfirm: () => {
            const input = document.getElementById("swal-input1").value;
            const select = document.getElementById("swal-input2").value;

            const parsedNumber = parseInt(input, 10);

            if (!select) {
                Swal.showValidationMessage("Veuillez sélectionner un équipement.");
                return false;
            }

            if (!input || isNaN(parsedNumber) || parsedNumber < 1) {
                Swal.showValidationMessage(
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

            Swal.fire("Succès!", `Ajout de ${dataToSend.equipmentCount} ${selectedEquipment.name}.`, "success");

            // Reload measure list
            onMeasuresUpdated();
        } catch (error) {
            Swal.fire(
                "Erreur API",
                "La modification n'a pas pu être sauvegardée sur le serveur.",
                "error"
            );
            console.error("Erreur lors de la mise à jour de la mesure:", error);
        }
    }
};
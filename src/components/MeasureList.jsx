import { useState, useEffect } from "react";
import {
  get_projects_by_id,
  get_equipements,
  update_measures,
} from "../api.js";
import Swal from "sweetalert2";

export default function MeasureList({
  projectId,
  onMeasuresUpdated,
  setSelectedMeasureCoords,
}) {
  const [measures, setMeasures] = useState(null);
  const [equipments, setEquipments] = useState(null);

  // Get all possible equipments
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const res = await get_equipements();
        setEquipments(res);
      } catch (error) {
        console.error("Erreur chargement projets :", error);
      }
    };
    loadProjects();
  }, []);

  // Get the measures of the project
  const loadMeasures = async () => {
    try {
      const res = await get_projects_by_id(projectId);
      setMeasures(res.securityMeasures);
    } catch (error) {
      console.error("Erreur chargement projets :", error);
    }
  };

  useEffect(() => {
    if (projectId) {
      loadMeasures();
    }
  }, [projectId]);

  // Render Swal Pop Up to create or update the equipments of a measure
  const showPopup = async (measure) => {
    if (!equipments || equipments.length === 0) {
      return Swal.fire(
        "Erreur",
        "La liste des équipements n'est pas chargée ou est vide.",
        "error"
      );
    }

    // Init values
    const currentEquipment = measure.equipment || { id: null, length: 0 };
    const isUpdateMode = !!currentEquipment.id;

    // Define default values
    const initialEquipmentId = currentEquipment.id
      ? currentEquipment.id.toString()
      : "";

    // Generate dynamic html equipment option in Swal Pop Up
    const equipmentOptions = equipments
      .map(
        (eq) =>
          `<option value="${eq.id}" ${
            eq.id.toString() === initialEquipmentId ? "selected" : ""
          }>${eq.name}</option>`
      )
      .join("");

    const { value: formValues } = await Swal.fire({
      title: `${
        isUpdateMode ? "Modifier l'équipement" : "Ajouter un équipement"
      }`,
      html: `
            <select id="swal-input2" class="swal2-select" style="margin-bottom: 10px;">
                <option value="" disabled ${
                  !initialEquipmentId ? "selected" : ""
                }>-- Choisir un type --</option>
                ${equipmentOptions} 
            </select>
            <input 
                id="swal-input1" 
                class="swal2-input" 
                type="number" 
                min="1"
                placeholder="Nombre d'équipement"
                value=${measure.equipmentCount}>
        `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Valider",
      cancelButtonText: "Annuler",
      preConfirm: () => {
        const input = document.getElementById("swal-input1").value;
        const select = document.getElementById("swal-input2").value;

        // Convert number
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
      // Send data to modify the measure
      try {
        const dataToSend = {
          equipmentCount: formValues.equipmentCount,
          equipmentId: formValues.equipmentId,
        };

        await update_measures(measure.id, dataToSend);

        Swal.fire("Succès!", `Mesure ${measure.id} mise à jour.`, "success");

        // Reload measure list
        await loadMeasures();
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
  return (
    <div>
      <h1>Measures</h1>
      {measures &&
        measures.map((measure) => (
          <div
            key={measure.id}
            className="border p-4 rounded shadow cursor-pointer hover:bg-gray-100"
            onClick={() => showPopup(measure)}
            onMouseEnter={() =>
              setSelectedMeasureCoords([measure.posX, measure.posY])
            }
          >
            <h3 className="text-lg font-semibold">
              {measure.posX} - {measure.posY}
            </h3>
            <p className="text-sm text-gray-600">
              {measure.equipmentCount
                ? `Equipements : ${measure.equipmentCount}`
                : "Aucun équipement"}
            </p>
          </div>
        ))}
    </div>
  );
}
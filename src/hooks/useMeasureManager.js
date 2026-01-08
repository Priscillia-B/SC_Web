import { useState, useEffect } from "react";
import { create_measure } from "../api/measuresApi";
import { notify, errorPopUp } from "../utils/notify";

export const useMeasureManager = (
  project,
  equipments,
  updateMap,
  activeMode
) => {
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [tempLineCoords, setTempLineCoords] = useState([]);

  useEffect(() => {
    if (
      activeMode === "measure" &&
      equipments.length > 0 &&
      !selectedEquipment
    ) {
      setSelectedEquipment(equipments[0]);
    }
    // Reset si on quitte le mode
    if (activeMode !== "measure") {
      setTempLineCoords([]);
    }
  }, [activeMode, equipments, selectedEquipment]);

  // Equipement ponctuel
  const addSinglePoint = async (pos) => {
    if (!selectedEquipment) return errorPopUp("Aucun équipement sélectionné");
    try {
      await create_measure({
        pos: pos, // {x, y}
        projectId: project.id,
        equipmentId: selectedEquipment.id,
        poseAt: project.beginsAt,
        deposeAt: project.endsAt,
      });
      updateMap();
      notify("Point ajouté !");
    } catch (e) {
      console.error(e);
      errorPopUp("Erreur lors de l'ajout du point.");
    }
  };

  // Equipement linéaire
  const addLinePoint = (pos) => {
    setTempLineCoords((prev) => [...prev, pos]);
  };

  const validateLine = async () => {
    if (tempLineCoords.length < 2) {
      return errorPopUp("Une ligne doit comporter au moins 2 points.");
    }
    try {
      await create_measure({
        pos: tempLineCoords, // [{x,y}, {x,y}]
        projectId: project.id,
        equipmentId: selectedEquipment.id,
        poseAt: project.beginsAt,
        deposeAt: project.endsAt,
      });
      updateMap();
      setTempLineCoords([]);
      notify("Ligne de sécurité ajoutée !");
    } catch (e) {
      console.error(e);
      errorPopUp("Erreur lors de l'ajout de la ligne.");
    }
  };

  const cancelLine = () => {
    setTempLineCoords([]);
  };

  return {
    selectedEquipment,
    setSelectedEquipment,
    tempLineCoords,
    addSinglePoint,
    addLinePoint,
    validateLine,
    cancelLine,
  };
};

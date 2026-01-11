import { useState, useEffect } from "react";
import { create_measure } from "../api/measuresApi";
import { notify, errorPopUp } from "../utils/notify";
import { MODES } from "../utils/constant";

export const useMeasureManager = (
  project,
  equipments,
  updateMap,
  activeMode
) => {
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  useEffect(() => {
    if (
      activeMode === MODES.MEASURE &&
      equipments.length > 0 &&
      !selectedEquipment
    ) {
      setSelectedEquipment(equipments[0]);
    }
  }, [activeMode, equipments, selectedEquipment]);

  // Equipement ponctuel
  const addSinglePoint = async (pos) => {
    if (!selectedEquipment) return errorPopUp("Aucun équipement sélectionné");
    try {
      await create_measure({
        pos: { x: pos.lat, y: pos.lng },
        projectId: project.id,
        equipmentId: selectedEquipment.id,
        poseAt: project.beginsAt,
        deposeAt: project.endsAt,
      });
      updateMap();
      notify("Point ajouté !");
    } catch {
      errorPopUp("Erreur lors de l'ajout du point.");
    }
  };

  return {
    selectedEquipment,
    setSelectedEquipment,
    addSinglePoint,
  };
};

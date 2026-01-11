import { useMemo } from "react";
import { MODES } from "../utils/constant";

export const useEquipmentLogic = ({
  activeMode,
  modes,
  editingShape,
  setEditingShape,
  equipments,
  measureManager,
  setActiveMode,
}) => {
  const currentSelectedEquipment = useMemo(() => {
    if (activeMode === modes.MEASURE) {
      return measureManager.selectedEquipment;
    }
    if (activeMode === modes.EDIT && editingShape?.type === MODES.MEASURE) {
      return equipments.find((e) => e.id == editingShape.equipmentId);
    }
    return null;
  }, [
    activeMode,
    modes,
    measureManager.selectedEquipment,
    editingShape?.equipmentId,
    equipments,
  ]);

  const handleEquipmentChange = (newEquipment) => {
    measureManager.setSelectedEquipment(newEquipment);

    const isEditing =
      editingShape &&
      (editingShape.type === MODES.MEASURE ||
        editingShape.id === "temp-measure");

    if (isEditing) {
      const oldEquipment = equipments.find(
        (e) => e.id === editingShape.equipmentId
      );

      const wasPolyline =
        editingShape.isPolyline ?? oldEquipment?.isPolyline ?? false;
      const isBecomingPolyline = newEquipment.isPolyline;

      let currentCoords = editingShape.coordinates;
      let newCoordinates = currentCoords;

      // Changement de forme
      if (wasPolyline !== isBecomingPolyline) {
        // Ligne --> Point (On garde le premier point)
        if (!isBecomingPolyline) {
          newCoordinates = Array.isArray(currentCoords[0])
            ? currentCoords[0]
            : currentCoords;
        }

        // Point --> Ligne (On crée un segment)
        else {
          const startPoint = Array.isArray(currentCoords[0])
            ? currentCoords[0]
            : currentCoords;

          if (startPoint && !isNaN(startPoint[0])) {
            const offset = 0.0002;
            const endPoint = [startPoint[0] + offset, startPoint[1] + offset];

            newCoordinates = [[startPoint[0], startPoint[1]], endPoint];
          }
        }
      }

      setEditingShape((prev) => ({
        ...prev,
        equipmentId: newEquipment.id,
        coordinates: newCoordinates,
        isPolyline: isBecomingPolyline,
      }));
    }
  };

  const handleStartEditingMeasure = (measure) => {
    const eqId = measure.equipment?.id || measure.equipmentId;
    const equipment = equipments.find((e) => e.id == eqId);
    const isPolyline = equipment?.isPolyline;

    let coordinates;
    // Conversion des données {x, y} vers [lat, lng]
    if (isPolyline && Array.isArray(measure.pos)) {
      coordinates = measure.pos.map((p) => [p.x, p.y]);
    } else if (!isPolyline && measure.pos) {
      coordinates = [measure.pos.x, measure.pos.y];
    } else {
      coordinates = [0, 0];
    }

    setEditingShape({
      id: measure.id,
      type: MODES.MEASURE,
      equipmentId: eqId,
      isPolyline: !!isPolyline,
      comment: measure.title || "",
      coordinates: coordinates,
    });
    setActiveMode(modes.EDIT);
  };

  return {
    currentSelectedEquipment,
    handleEquipmentChange,
    handleStartEditingMeasure,
  };
};

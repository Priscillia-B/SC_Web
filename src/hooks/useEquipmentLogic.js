import { useMemo } from "react";

export const useEquipmentLogic = ({
  activeMode,
  modes,
  editingShape,
  setEditingShape,
  equipments,
  measureManager,
  handleClearDrawing,
  setActiveMode,
}) => {
  const currentSelectedEquipment = useMemo(() => {
    if (activeMode === modes.MEASURE) {
      return measureManager.selectedEquipment;
    }
    if (activeMode === modes.EDIT && editingShape?.type === "measure") {
      return equipments.find((e) => e.id === editingShape.equipmentId);
    }
    return null;
  }, [
    activeMode,
    modes,
    measureManager.selectedEquipment,
    editingShape,
    equipments,
  ]);

  const handleEquipmentChange = (newEquipment) => {
    // Création
    if (activeMode === modes.MEASURE) {
      measureManager.setSelectedEquipment(newEquipment);
    }

    // Edition
    if (activeMode === modes.EDIT && editingShape?.type === "measure") {
      const oldEquipment = equipments.find(
        (e) => e.id === editingShape.equipmentId
      );

      let currentCoords = editingShape.coordinates;
      let newCoordinates = currentCoords;

      // Si on change de type
      if (oldEquipment?.isPolyline !== newEquipment.isPolyline) {
        // Passage d'une ligne à un point
        if (!newEquipment.isPolyline) {
          if (Array.isArray(currentCoords) && Array.isArray(currentCoords[0])) {
            newCoordinates = currentCoords[0]; // [lat, lng]
          }
        }

        // Passage d'un point à une ligne
        else {
          const startPoint =
            Array.isArray(currentCoords) && !Array.isArray(currentCoords[0])
              ? currentCoords
              : [0, 0];

          // Point d'arrivée décalé
          const endPoint = [startPoint[0] + 0.0002, startPoint[1] + 0.0002];

          newCoordinates = [startPoint, endPoint];
        }
      }

      // Mise à jour de l'état d'édition
      setEditingShape((prev) => ({
        ...prev,
        equipmentId: newEquipment.id,
        coordinates: newCoordinates,
        isPolyline: newEquipment.isPolyline,
      }));
    }
  };

  const handleStartEditingMeasure = (measure) => {
    const equipment = equipments.find((e) => e.id === measure.equipment?.id);
    const isPolyline = equipment?.isPolyline;

    let coordinates;
    if (isPolyline && Array.isArray(measure.pos)) {
      coordinates = measure.pos.map((p) => [p.x, p.y]);
    } else if (!isPolyline && measure.pos) {
      coordinates = [measure.pos.x, measure.pos.y];
    } else {
      coordinates = [0, 0];
    }

    setEditingShape({
      id: measure.id,
      type: "measure",
      equipmentId: measure.equipment?.id,
      isPolyline: isPolyline,
      comment: measure.title,
      fillColor: "#2563eb",
      coordinates: coordinates,
      originalData: measure,
    });

    handleClearDrawing();
    setActiveMode(modes.EDIT);
  };

  return {
    currentSelectedEquipment,
    handleEquipmentChange,
    handleStartEditingMeasure,
  };
};

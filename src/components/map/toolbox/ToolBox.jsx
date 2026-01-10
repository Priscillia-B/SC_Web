import React, { useState, useEffect } from "react";
import {
  Check,
  X,
  Plus,
  MousePointer,
  Trash2,
  Pencil,
  Shapes,
  AlertCircle,
} from "lucide-react";
import EquipmentPanel from "./EquipmentPanel";
import GeometryPanel from "./GeometryPanel";

const MODE_LABELS = {
  measure: "Ajout de points à sécuriser",
  polygon: "Dessin de zone",
  line: "Dessin de ligne",
  point: "Ajout de point d'attention",
  trash: "Mode suppression",
  edit: "Mode édition : Sélectionnez un objet",
};

const TOOLS = [
  { id: "mouse", icon: MousePointer },
  { id: "edit", icon: Pencil },
  { id: "trash", icon: Trash2 },
  { id: "separator", icon: "" },
  { id: "measure", icon: Plus },
  { id: "geometry_group", icon: Shapes },
  { id: "point", icon: AlertCircle },
];

export default function ToolBox({
  activeMode,
  onSetMode,
  onValidateDrawing,
  onClearDrawing,
  onUpdateShape,
  onColorChange,
  editingShape,
  equipments = [],
  selectedEquipment,
  setSelectedEquipment,
  isDrawingLine,
  isEditingMeasure,
}) {
  const [geoConfig, setGeoConfig] = useState({
    type: "polygon",
    name: "",
    color: "#3388ff",
  });

  const isCreatingGeometry =
    activeMode === "polygon" || activeMode === "line" || activeMode === "point";
  const isEditingGeometry =
    activeMode === "edit" && editingShape && !isEditingMeasure;

  const showGeometryPanel = isCreatingGeometry || isEditingGeometry;
  const showEquipmentPanel = activeMode === "measure" || isEditingMeasure;

  // Les actions (valider/annuler) s'affichent si on dessine ou si on édite
  const showFloatingActions =
    isCreatingGeometry ||
    isEditingGeometry ||
    isEditingMeasure ||
    (activeMode === "measure" && isDrawingLine);

    
  useEffect(() => {
    if (onColorChange) {
      onColorChange(geoConfig.color);
    }
    if (onUpdateShape && (isCreatingGeometry || isEditingGeometry)) {
      onUpdateShape({
        fillColor: geoConfig.color,
        comment: geoConfig.name,
        type: geoConfig.type,
      });
    }
  }, [geoConfig, isCreatingGeometry, isEditingGeometry]);

  // Synchronisation du mode avec le type de géométrie choisi
  useEffect(() => {
    if (isCreatingGeometry) {
      if (activeMode !== geoConfig.type) {
        onClearDrawing();
        onSetMode(geoConfig.type);
      }
    }
  }, [geoConfig.type]);

  // Initialisation du panel de géométrie lors de l'entrée en mode édition
  useEffect(() => {
    if (isEditingGeometry && editingShape) {
      const normalizedColor = String(editingShape.fillColor).toLowerCase();
      setGeoConfig({
        type: editingShape.type || "polygon",
        name: editingShape.comment || "",
        color: normalizedColor,
      });
    }
  }, [editingShape?.id, isEditingGeometry]);

  // Reset du nom lors du changement de mode
  useEffect(() => {
    if (!isCreatingGeometry && !isEditingGeometry) {
      setGeoConfig((prev) => ({ ...prev, name: "" }));
    }
  }, [activeMode]);

  const handleToolClick = (toolId) => {
    if (toolId === "geometry_group") {
      if (geoConfig.type === "point") {
        setGeoConfig((prev) => ({ ...prev, type: "polygon" }));
        onSetMode("polygon");
      } else {
        onSetMode(geoConfig.type);
      }
    } else if (toolId === "point") {
      setGeoConfig((prev) => ({ ...prev, type: "point" }));
      onSetMode("point");
    } else {
      onSetMode(toolId);
    }
  };

  const handleGlobalValidate = async () => {
    const options = { name: geoConfig.name, fillColor: geoConfig.color };
    const success = await onValidateDrawing(options);

    if (success) {
      setGeoConfig((prev) => ({ ...prev, name: "" }));
    }
  };

  const handleGlobalCancel = () => {
    onClearDrawing();
  };

  return (
    <div className="absolute bottom-4 left-4 z-1000 flex flex-col gap-2 items-start pointer-events-none">
      {/* Panel de sélection des équipements */}
      {showEquipmentPanel && (
        <EquipmentPanel
          equipments={equipments}
          selectedEquipment={selectedEquipment}
          onSelect={(eq) => {
            setSelectedEquipment(eq);
            if (activeMode === "measure" && isDrawingLine) {
              onClearDrawing();
            }
          }}
          title={isEditingMeasure ? "Modifier le type" : "Type d'équipement"}
        />
      )}

      {/* Panel de configuration des géométries */}
      {showGeometryPanel && (
        <GeometryPanel
          config={geoConfig}
          setConfig={setGeoConfig}
          isEditMode={isEditingGeometry}
        />
      )}

      {activeMode !== "mouse" && (
        <div className="bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg border border-white/20 pointer-events-auto ml-1 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          {activeMode === "edit"
            ? editingShape
              ? "Edition en cours"
              : "Sélectionnez un élément"
            : MODE_LABELS[activeMode]}
        </div>
      )}

      <div className="flex gap-2 pointer-events-auto">
        <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex items-center gap-1">
          {TOOLS.map((tool, index) => {
            if (tool.id === "separator")
              return (
                <div
                  key={`sep-${index}`}
                  className="border-r border-neutral-200 h-6 mx-1"
                ></div>
              );

            const Icon = tool.icon;
            const isActive =
              tool.id === "geometry_group"
                ? activeMode === "polygon" || activeMode === "line"
                : activeMode === tool.id;

            return (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className={`w-11 h-11 rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                  isActive
                    ? "bg-blue-500 shadow-md text-white"
                    : "bg-white hover:bg-gray-100 text-gray-700"
                }`}
              >
                <Icon size={20} />
              </button>
            );
          })}
        </div>

        {showFloatingActions && (
          <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex gap-1 animate-in fade-in slide-in-from-left-4">
            <button
              onClick={handleGlobalValidate}
              title="Valider"
              className="w-11 h-11 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            >
              <Check size={20} />
            </button>
            <button
              onClick={handleGlobalCancel}
              title="Annuler"
              className="w-11 h-11 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

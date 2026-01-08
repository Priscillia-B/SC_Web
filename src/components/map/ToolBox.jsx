import React from "react";
import {
  Check,
  X,
  Triangle,
  Slash,
  Plus,
  MousePointer,
  Trash2,
  Pencil,
} from "lucide-react";
import { GeometryForm } from "./GeometryForm.jsx";
import { errorPopUp } from "../../utils/notify.js";
import { ICONS } from "../../utils/constant.js";

const MODE_LABELS = {
  measure: "Ajout de points à sécuriser",
  polygon: "Dessin de zone",
  line: "Dessin de ligne",
  trash: "Mode suppression",
  edit: "Mode édition",
};

const TOOLS = [
  { id: "mouse", icon: MousePointer },
  { id: "edit", icon: Pencil },
  { id: "trash", icon: Trash2 },
  { id: "separator", icon: "" },
  { id: "measure", icon: Plus },
  { id: "polygon", icon: Triangle },
  { id: "line", icon: Slash },
];

export default function ToolBox({
  activeMode,
  onSetMode,
  onValidateDrawing,
  onSaveGeometry,
  onClearDrawing,

  // Measures
  equipments = [],
  selectedEquipment,
  setSelectedEquipment,
  isDrawingLine,
  onValidateMeasureLine,
  onCancelMeasureLine,
  isEditingMeasure,
}) {
  const handleGeneralValidate = async () => {
    if (activeMode === "measure" && isDrawingLine) {
      await onValidateMeasureLine();
      return;
    }

    if (activeMode === "edit") {
      await onValidateDrawing();
      return;
    }

    const shapeData = await onValidateDrawing(null);

    if (!shapeData?.isValid) {
      errorPopUp(
        `Il faut au moins ${shapeData.minPoints} points.`,
        "Attention",
        "warning"
      );
      return;
    }
    const formValues = await GeometryForm({
      title:
        activeMode === "line" ? "Options de la ligne" : "Options de la zone",
    });

    if (formValues) {
      await onSaveGeometry(shapeData, formValues);
    }
  };

  const handleGeneralCancel = () => {
    if (activeMode === "measure" && isDrawingLine) {
      onCancelMeasureLine();
    } else {
      onClearDrawing();
    }
  };

  // On affiche les boutons d'action si on dessine une géométrie ou une ligne de mesure
  const showActionButtons =
    activeMode === "polygon" ||
    activeMode === "line" ||
    activeMode === "edit" ||
    (activeMode === "measure" && isDrawingLine);

  const showEquipmentPanel =
    activeMode === "measure" || (activeMode === "edit" && isEditingMeasure);

  return (
    <div className="absolute bottom-4 left-4 z-1000 flex flex-col gap-2 items-start pointer-events-none">
      {/* Choix d'équipement */}
      {showEquipmentPanel && (
        <div className="pointer-events-auto bg-white/90 backdrop-blur-md shadow-2xl p-2 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 mb-1 max-h-60 overflow-y-auto w-64 scrollbar-thin scrollbar-thumb-gray-200">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase mb-2 px-1">
            {activeMode === "edit" ? "Modifier le type" : "Type d'équipement"}
          </h3>
          <div className="flex flex-col gap-1">
            {equipments.map((eq) => (
              <button
                key={eq.id}
                onClick={() => {
                  setSelectedEquipment(eq);
                  if (activeMode === "measure" && isDrawingLine)
                    onCancelMeasureLine();
                }}
                className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-all text-left ${
                  selectedEquipment?.id === eq.id
                    ? "bg-blue-500 text-white shadow-md"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                <img
                  src={ICONS[eq.name] || ICONS["Custom"]}
                  alt=""
                  className={`w-5 h-5 object-contain ${
                    selectedEquipment?.id === eq.id ? "brightness-0 invert" : ""
                  }`}
                />
                <div className="flex flex-col leading-none">
                  <span className="font-medium">
                    {eq.name}
                    {eq.length && <> - {eq.length / 10}m</>}
                  </span>
                  <span
                    className={`text-[10px] ${
                      selectedEquipment?.id === eq.id
                        ? "text-blue-100"
                        : "text-gray-400"
                    }`}
                  >
                    {eq.isPolyline ? "Tracé (Ligne)" : "Point unique"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeMode !== "mouse" && (
        <div className="bg-linear-to-r from-blue-600 to-blue-500 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg border border-white/20 animate-in fade-in slide-in-from-bottom-2 pointer-events-auto ml-1 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          {MODE_LABELS[activeMode]}
        </div>
      )}

      <div className="flex gap-2 pointer-events-auto">
        <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex items-center gap-1">
          {TOOLS.map((tool, index) => {
            const Icon = tool.icon;
            const isActive = activeMode === tool.id;

            if (tool.id === "separator")
              return (
                <div
                  key={`sep-${index}`}
                  className="border border-neutral-200 h-full"
                ></div>
              );

            return (
              <button
                key={tool.id}
                onClick={() => onSetMode(tool.id)}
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

        {showActionButtons && (
          <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex gap-1 animate-in fade-in slide-in-from-left-4">
            <button
              onClick={handleGeneralValidate}
              title="Valider"
              className="w-11 h-11 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Check size={20} />
            </button>
            <button
              onClick={handleGeneralCancel}
              title="Annuler / Effacer"
              className="w-11 h-11 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

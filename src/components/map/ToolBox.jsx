import React from "react";
import {
  Check,
  X,
  Triangle,
  Slash,
  MapPin,
  MousePointer,
  Trash2,
  Pencil,
} from "lucide-react";
import { GeometryForm } from "./GeometryForm.jsx";
import { errorPopUp } from "../../utils/notify.js";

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
  { id: "measure", icon: MapPin },
  { id: "polygon", icon: Triangle },
  { id: "line", icon: Slash },
];

export default function ToolBox({
  activeMode,
  onSetMode,
  onValidateDrawing,
  onSaveGeometry,
  onClearDrawing,
}) {
  const handleSaveClick = async () => {
    if (activeMode === "edit") {
      onValidateDrawing();
      return;
    }

    const shapeData = onValidateDrawing(null);

    if (!shapeData?.isValid) {
      errorPopUp(
        `Il faut au moins ${shapeData.minPoints} points.`,
        "Attention",
        "warning"
      );
      return;
    }
    const formValues = await GeometryForm({
      title: activeMode === "line" ? "Options de la ligne" : "Options de la zone",
    });

    if (formValues) {
      onSaveGeometry(shapeData, formValues);
    }
  };

  const isDrawingMode =
    activeMode === "polygon" || activeMode === "line" || activeMode === "edit";

  return (
    <div className="absolute bottom-4 left-4 z-1000 flex flex-col gap-2 items-start pointer-events-none">
      {activeMode !== "mouse" && (
        <div className="bg-linear-to-r from-blue-600 to-blue-500 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg border border-white/20 animate-in fade-in slide-in-from-bottom-2 pointer-events-auto ml-1 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          {MODE_LABELS[activeMode]}
        </div>
      )}

      <div className="flex gap-2 pointer-events-auto">
        {/* Barre d'outils */}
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

        {/* Valider / Annuler */}
        {isDrawingMode && (
          <div className="bg-white/90 shadow-2xl p-1.5 rounded-xl flex gap-1 animate-in fade-in slide-in-from-left-4">
            <button
              onClick={handleSaveClick}
              className="w-11 h-11 rounded-lg bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Check size={20} />
            </button>
            <button
              onClick={() => onClearDrawing()}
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

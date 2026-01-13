import { Triangle, Slash, Shapes, AlertCircle } from "lucide-react";
import ColorPicker from "./ColorPicker";
import { MODES } from "../../../utils/constant";

export default function GeometryPanel({ config, setConfig, isEditMode }) {
  const handleColorChange = (newColor) => {
    if (!newColor) return;
    setConfig((p) => ({ ...p, color: newColor.toLowerCase() }));
  };

  return (
    <div className="pointer-events-auto bg-white/90 backdrop-blur-md shadow-2xl p-3 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 mb-1 w-64">
      <h3 className="text-[10px] font-bold text-gray-700 uppercase tracking-wider mb-3 px-1 flex items-center gap-2">
        {config.type === MODES.POINT ? (
          <AlertCircle size={12} />
        ) : (
          <Shapes size={12} />
        )}

        {isEditMode
          ? config.type === MODES.POINT
            ? "Modifier le point d'attention"
            : "Modifier la géométrie"
          : "Options"}
      </h3>

      {/* Switch type */}
      {!isEditMode && config.type !== MODES.POINT && (
        <div className="flex bg-gray-100 p-1 rounded-lg mb-3">
          <button
            onClick={() => setConfig((p) => ({ ...p, type: MODES.POLYGON }))}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              config.type === MODES.POLYGON
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Triangle
              size={12}
              className={config.type === MODES.POLYGON ? "fill-current" : ""}
            />{" "}
            Zone
          </button>
          <button
            onClick={() => setConfig((p) => ({ ...p, type: MODES.LINE }))}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              config.type === MODES.LINE
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Slash size={12} /> Ligne
          </button>
        </div>
      )}

      <div className="mb-3 px-1">
        <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5">
          Nom de l'élément
        </label>
        <input
          type="text"
          value={config.title || ""}
          onChange={(e) => setConfig((p) => ({ ...p, title: e.target.value }))}
          placeholder={"Ajouter un nom..."}
          className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none bg-white/50"
        />
      </div>

      <div className="mb-3 px-1">
        <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-1.5">
          Description
        </label>
        <textarea
          rows={3}
          value={config.comment || ""}
          onChange={(e) =>
            setConfig((p) => ({ ...p, comment: e.target.value }))
          }
          placeholder={"Ajouter une description..."}
          className="w-full px-2 py-1.5 text-xs text-gray-700 border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none bg-white/50 resize-none"
        />
      </div>

      <ColorPicker
        label="Couleur d'affichage"
        selectedColor={config.color}
        onChange={handleColorChange}
      />
    </div>
  );
}

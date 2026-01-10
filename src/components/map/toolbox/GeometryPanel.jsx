import React from "react";
import { Triangle, Slash, Palette } from "lucide-react";

const PRESET_COLORS = [
  "#3388ff", // Bleu
  "#ef4444", // Rouge
  "#22c55e", // Vert
  "#eab308", // Jaune
  "#a855f7", // Violet
  "#f97316", // Orange
  "#000000", // Noir
];

export default function GeometryPanel({ config, setConfig, isEditMode }) {
  const handleColorChange = (newColor) => {
    if (!newColor) return;
    setConfig((p) => ({ ...p, color: newColor.toLowerCase() }));
  };

  return (
    <div className="pointer-events-auto bg-white/90 backdrop-blur-md shadow-2xl p-3 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 mb-1 w-64">
      <h3 className="text-[10px] font-bold text-gray-400 uppercase mb-2 px-1 flex items-center gap-2">
        <Palette size={12} />{" "}
        {isEditMode
          ? config.type === "point"
            ? "Modifier le point d'attention"
            : "Modifier la géométrie"
          : "Options"}
      </h3>

      {/* Switch type */}
      {!isEditMode && config.type !== "point" && (
        <div className="flex bg-gray-100 p-1 rounded-lg mb-3">
          <button
            onClick={() => setConfig((p) => ({ ...p, type: "polygon" }))}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              config.type === "polygon"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Triangle
              size={12}
              className={config.type === "polygon" ? "fill-current" : ""}
            />{" "}
            Zone
          </button>
          <button
            onClick={() => setConfig((p) => ({ ...p, type: "line" }))}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              config.type === "line"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Slash size={12} /> Ligne
          </button>
        </div>
      )}

      {/* Input nom */}
      <div className="mb-3 px-1">
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
          {config.type === "point" ? "Description" : "Nom de l'élément"}
        </label>
        <input
          type="text"
          value={config.name}
          onChange={(e) => setConfig((p) => ({ ...p, name: e.target.value }))}
          placeholder={
            config.type === "polygon"
              ? "Nom de la zone..."
              : config.type === "line"
              ? "Nom de la ligne..."
              : "Ajouter une description..."
          }
          className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none bg-white/50"
        />
      </div>

      {/* Sélecteur couleur */}
      <div className="px-1">
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">
          Couleur d'affichage
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((c) => {
            const isSelected = config.color?.toLowerCase() === c.toLowerCase();

            return (
              <button
                key={c}
                type="button"
                onClick={() => handleColorChange(c)}
                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                  isSelected
                    ? "border-gray-600 scale-110 ring-1 ring-offset-1 ring-gray-400"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

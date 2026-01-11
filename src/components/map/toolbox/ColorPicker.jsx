import React from "react";
import { PRESET_COLORS } from "../../../utils/constant";
import { Palette } from "lucide-react";

export default function ColorPicker({ label, selectedColor, onChange }) {
  return (
    <div className="px-1">
      <label className="block text-[9px] font-bold text-gray-600 uppercase tracking-tight mb-2 flex items-center gap-1">
        <Palette size={10} />
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((c) => {
          const isSelected = selectedColor?.toLowerCase() === c.toLowerCase();

          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                isSelected
                  ? "border-gray-600 scale-110 ring-1 ring-offset-1 ring-gray-400 shadow-sm"
                  : "border-transparent"
              }`}
              style={{ backgroundColor: c }}
              title={c}
            />
          );
        })}
      </div>
    </div>
  );
}

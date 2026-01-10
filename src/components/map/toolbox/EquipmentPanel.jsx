import React from "react";
import { ICONS } from "../../../utils/constant";

export default function EquipmentPanel({
  equipments,
  selectedEquipment,
  onSelect,
  title,
}) {
  return (
    <div className="pointer-events-auto bg-white/90 backdrop-blur-md shadow-2xl p-2 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 mb-1 max-h-60 overflow-y-auto w-64 scrollbar-thin scrollbar-thumb-gray-200">
      <h3 className="text-[10px] font-bold text-gray-400 uppercase mb-2 px-1">
        {title}
      </h3>
      <div className="flex flex-col gap-1">
        {equipments.map((eq) => (
          <button
            key={eq.id}
            onClick={() => onSelect(eq)}
            className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-all text-left cursor-pointer ${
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
  );
}
